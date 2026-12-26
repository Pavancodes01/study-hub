package h;
import com.sun.jdi.*;
import com.sun.jdi.connect.*;
import com.sun.jdi.event.*;
import com.sun.jdi.request.*;
import java.util.*;

/**
 * java h.Tracer <class dir> <head> <tail> <package>...
 * Steps through each solution line by line with the Java debugger API and prints one JSON line per package:
 * {id, out, err, total, ev: [{i, l: line, m: method, c: class, f: [{m, v: [[name, type, value]]}] (innermost first), self, h: heap, ret}]}
 * Only the first <head> and the last <tail> steps are recorded.
 */
public class Tracer {
    static final int LIMIT = 8_000;
    public static void main(String[] a) throws Exception {
        int head = Integer.parseInt(a[1]), tail = Integer.parseInt(a[2]);
        LaunchingConnector con = Bootstrap.virtualMachineManager().defaultConnector();
        Map<String, Connector.Argument> args = con.defaultArguments();
        args.get("options").setValue("-Xss64m -XX:+UseSerialGC --add-opens java.base/java.util=ALL-UNNAMED -cp \"" + a[0] + "\"");
        args.get("main").setValue("h.Snap " + String.join(" ", Arrays.asList(a).subList(3, a.length)));
        VirtualMachine vm = con.launch(args);
        pipe(vm.process().getErrorStream()); pipe(vm.process().getInputStream());
        var out = new java.io.PrintStream(new java.io.FileOutputStream(java.io.FileDescriptor.out), true, "UTF-8");
        EventRequestManager erm = vm.eventRequestManager();
        for (String c : new String[]{"h.Snap", "*.Main"}) { ClassPrepareRequest r = erm.createClassPrepareRequest(); r.addClassFilter(c); r.enable(); }
        ClassType snap = null; Method snapM = null; ArrayType objs = null;
        StepRequest step = null; MethodExitRequest exit = null; String pkg = null;
        int count = 0, total = 0, pass = 0; StringBuilder ev = new StringBuilder();
        loop: while (true) {
            EventSet set = vm.eventQueue().remove();
            for (Event e : set) {
                if (e instanceof VMDisconnectEvent || e instanceof VMDeathEvent) break loop;
                if (e instanceof ClassPrepareEvent p) {
                    ReferenceType t = p.referenceType();
                    if (t.name().equals("h.Snap")) {
                        snap = (ClassType) t; snapM = t.methodsByName("snap").get(0);
                        erm.createBreakpointRequest(t.methodsByName("done").get(0).location()).enable();
                    } else erm.createBreakpointRequest(t.methodsByName("run").get(0).location()).enable();
                    continue;
                }
                if (e instanceof BreakpointEvent b) {
                    Method m = b.location().method();
                    if (m.name().equals("run")) {
                        pkg = b.location().declaringType().name().replace(".Main", ""); count = 0;
                        step = erm.createStepRequest(b.thread(), StepRequest.STEP_LINE, StepRequest.STEP_INTO); step.addClassFilter(pkg + ".*"); step.enable();
                        exit = erm.createMethodExitRequest(); exit.addClassFilter(pkg + ".*"); exit.setSuspendPolicy(EventRequest.SUSPEND_EVENT_THREAD); exit.enable();
                    } else {
                        if (step != null) { erm.deleteEventRequest(step); erm.deleteEventRequest(exit); step = null; exit = null; }
                        List<Value> v = b.thread().frame(0).getArgumentValues();
                        if (pass++ % 2 == 0) { total = count; ev.setLength(0); }
                        else out.println("{\"id\":" + q(v.get(0)) + ",\"out\":" + q(v.get(1)) + ",\"err\":" + q(v.get(2)) + ",\"total\":" + total + ",\"ev\":[" + ev + "]}");
                    }
                    continue;
                }
                if (!(e instanceof StepEvent) && !(e instanceof MethodExitEvent) || step == null) continue;
                LocatableEvent le = (LocatableEvent) e; Method m = le.location().method(); ReferenceType dt = le.location().declaringType();
                if (e instanceof MethodExitEvent && !dt.name().startsWith(pkg + ".")) continue;
                if (dt.name().equals(pkg + ".Main") || dt.name().contains("$$") || le.location().lineNumber() < 0 || m.isStaticInitializer() || m.isSynthetic() || m.name().startsWith("lambda$") || m.isConstructor() && !own(dt, le.thread())) continue;
                int i = count++;
                if (count > LIMIT) { step.disable(); exit.disable(); continue; }
                if (pass % 2 == 0 || i >= head && i < total - tail) continue;
                step.disable(); exit.disable();                // method-exit events would slow the snapshot down a hundred times
                if (objs == null) objs = (ArrayType) vm.classesByName("java.lang.Object[]").get(0);
                String s = record(i, le, m, dt, pkg, vm, snap, snapM, objs, e instanceof MethodExitEvent x ? x : null);
                if (ev.length() > 0) ev.append(','); ev.append(s);
                step.enable(); exit.enable();
            }
            set.resume();
        }
    }
    /** A constructor is interesting for LRUCache and friends, which the test creates itself, not for list or trie nodes. */
    static boolean own(ReferenceType t, ThreadReference th) throws Exception {
        return th.frameCount() > 1 && th.frame(1).location().declaringType().name().endsWith(".Main") && !t.name().endsWith(".Solution") && !t.name().endsWith("Node");
    }
    static String record(int i, LocatableEvent e, Method m, ReferenceType dt, String pkg, VirtualMachine vm, ClassType snap, Method snapM, ArrayType objs, MethodExitEvent x) throws Exception {
        ThreadReference th = e.thread(); List<Value> roots = new ArrayList<>();
        StringBuilder f = new StringBuilder(); int shown = 0, depth = 0; ObjectReference self = null;
        for (StackFrame fr : th.frames()) {
            ReferenceType t = fr.location().declaringType(); String mn = fr.location().method().name();
            if (!t.name().startsWith(pkg + ".") || t.name().endsWith(".Main")) continue;
            if (mn.startsWith("lambda$") || t.name().contains("$$")) continue;
            depth++;
            if (shown >= 14) continue;
            if (shown++ > 0) f.append(',');
            if (self == null) self = fr.thisObject();
            f.append("{\"m\":\"").append(mn).append("\",\"l\":").append(fr.location().lineNumber()).append(",\"a\":").append(fr.location().method().argumentTypeNames().size()).append(",\"v\":[");
            List<LocalVariable> vars; try { vars = fr.visibleVariables(); } catch (AbsentInformationException none) { vars = List.of(); }   // a method without any variable
            Map<LocalVariable, Value> vals = fr.getValues(vars); boolean first = true;
            for (LocalVariable v : vars) {
                if (v.name().indexOf('$') >= 0) continue;
                f.append(first ? "" : ",").append("[\"").append(v.name()).append("\",\"").append(v.typeName().replaceAll("[\\w$]+\\.", "").replaceAll("\\w+\\$", "")).append("\",").append(enc(vals.get(v), roots)).append(']'); first = false;
            }
            f.append("]}");
        }
        String ret = x == null || m.returnTypeName().equals("void") ? null : enc(x.returnValue(), roots), me = enc(self, roots);
        ArrayReference arr = objs.newInstance(roots.size());
        if (!roots.isEmpty()) arr.setValues(roots);
        String s = ((StringReference) snap.invokeMethod(th, snapM, List.of(arr), ObjectReference.INVOKE_SINGLE_THREADED)).value();
        return "{\"i\":" + i + ",\"l\":" + e.location().lineNumber() + ",\"m\":\"" + m.name() + "\",\"c\":\"" + dt.name().substring(pkg.length() + 1) + "\",\"d\":" + depth + ",\"f\":[" + f + "],\"self\":" + me +
            (x == null ? "" : ",\"x\":1") + (ret == null ? "" : ",\"ret\":" + ret) + ",\"s\":" + s + "}";
    }
    /** Primitives are written here; objects become {"o": index into the snapshot}. */
    static String enc(Value v, List<Value> roots) {
        if (v == null) return "null";
        if (v instanceof CharValue c) return T.esc("" + c.value());
        if (v instanceof LongValue l) return Snap.val(l.value());
        if (v instanceof DoubleValue d) return Snap.val(d.value());
        if (v instanceof PrimitiveValue) return v.toString();
        roots.add(v); return "{\"o\":" + (roots.size() - 1) + "}";
    }
    static String q(Value v) { return T.esc(((StringReference) v).value()); }
    static void pipe(java.io.InputStream in) { Thread t = new Thread(() -> { try { in.transferTo(System.err); } catch (java.io.IOException e) { } }); t.setDaemon(true); t.start(); }
}
