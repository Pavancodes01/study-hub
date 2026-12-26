package h;
import java.lang.reflect.*;
import java.util.*;

/** Test helper: turns an example like "nums = [1,2], k = 3" into arguments, runs the solution, records dry-run rows. */
public class T {
    static List<String[]> rows = new ArrayList<>();
    public static void row(Object... cells) {
        String[] r = new String[cells.length];
        for (int i = 0; i < r.length; i++) r[i] = str(cells[i]);
        rows.add(r);
    }

    // ---- printing ----
    public static String str(Object o) {
        if (o == null) return "null";
        if (o instanceof Integer i) return i == Integer.MAX_VALUE ? "∞" : i == Integer.MIN_VALUE ? "-∞" : "" + i;
        if (o instanceof Long l) return l == Long.MAX_VALUE ? "∞" : l == Long.MIN_VALUE ? "-∞" : "" + l;
        if (o instanceof Double d) return d == Double.MAX_VALUE ? "∞" : d == Math.rint(d) && Math.abs(d) < 1e9 ? d.longValue() + ".0" : "" + Math.round(d * 1e5) / 1e5;
        if (o instanceof ListNode n) {
            StringBuilder sb = new StringBuilder(); Set<ListNode> seen = Collections.newSetFromMap(new IdentityHashMap<>());
            for (; n != null; n = n.next) { if (!seen.add(n)) { sb.append("→(back to ").append(n.val).append(")"); break; } sb.append(sb.length() > 0 ? "→" : "").append(n.val); }
            return sb.toString();
        }
        if (o instanceof TreeNode t) return "" + t.val;
        if (o instanceof Node n) return "" + n.val;
        if (o.getClass().isArray()) {
            StringJoiner j = new StringJoiner(", ", "[", "]");
            for (int i = 0; i < Array.getLength(o); i++) j.add(str(Array.get(o, i)));
            return j.toString();
        }
        if (o instanceof PriorityQueue<?> q) { PriorityQueue<Object> c = new PriorityQueue<>(q); List<Object> l = new ArrayList<>(); while (!c.isEmpty()) l.add(c.poll()); return str(l); }
        if (o instanceof Iterable<?> it) { StringJoiner j = new StringJoiner(", ", "[", "]"); for (Object x : it) j.add(str(x)); return j.toString(); }
        if (o instanceof Map<?, ?> m) { StringJoiner j = new StringJoiner(", ", "{", "}"); m.forEach((k, v) -> j.add(str(k) + ":" + str(v))); return j.toString(); }
        return o.toString();
    }
    public static String treeStr(TreeNode r) {
        List<String> out = new ArrayList<>(); Deque<Optional<TreeNode>> q = new ArrayDeque<>(); q.add(Optional.ofNullable(r));
        while (!q.isEmpty()) { TreeNode n = q.poll().orElse(null); if (n == null) { out.add("null"); continue; } out.add("" + n.val); q.add(Optional.ofNullable(n.left)); q.add(Optional.ofNullable(n.right)); }
        while (!out.isEmpty() && out.get(out.size() - 1).equals("null")) out.remove(out.size() - 1);
        return out.toString();
    }

    // ---- building ----
    public static ListNode list(int... v) { ListNode d = new ListNode(0), t = d; for (int x : v) t = t.next = new ListNode(x); return d.next; }
    public static ListNode cycle(int pos, int... v) { ListNode h = list(v), t = h, p = null; for (int i = 0; t != null; i++) { if (i == pos) p = t; if (t.next == null) { t.next = p; break; } t = t.next; } return h; }
    public static TreeNode tree(Object... v) {
        if (v.length == 0 || v[0] == null) return null;
        TreeNode r = new TreeNode((Integer) v[0]); Deque<TreeNode> q = new ArrayDeque<>(); q.add(r); int i = 1;
        while (i < v.length) { TreeNode n = q.poll(); if (v[i] != null) q.add(n.left = new TreeNode((Integer) v[i])); i++; if (i < v.length) { if (v[i] != null) q.add(n.right = new TreeNode((Integer) v[i])); i++; } }
        return r;
    }
    public static TreeNode find(TreeNode r, int v) { if (r == null || r.val == v) return r; TreeNode l = find(r.left, v); return l != null ? l : find(r.right, v); }

    // ---- reading "a = [1,2], s = \"x\"" ----
    String s; int i;
    T(String s) { this.s = s; }
    void ws() { while (i < s.length() && " ,".indexOf(s.charAt(i)) >= 0) i++; }
    Object value() {
        ws(); char c = s.charAt(i);
        if (c == '[') { i++; List<Object> l = new ArrayList<>(); for (ws(); s.charAt(i) != ']'; ws()) l.add(value()); i++; return l; }
        if (c == '"') { int e = s.indexOf('"', i + 1); String r = s.substring(i + 1, e); i = e + 1; return r; }
        int b = i; while (i < s.length() && ",] ".indexOf(s.charAt(i)) < 0) i++;
        String w = s.substring(b, i);
        if (w.equals("null")) return null;
        if (w.equals("true") || w.equals("false")) return w.equals("true");
        if (w.contains(".")) return Double.valueOf(w);
        return Long.valueOf(w);
    }
    static Object conv(Object v, Type t) {
        if (t instanceof ParameterizedType p) { List<Object> l = new ArrayList<>(); for (Object x : (List<?>) v) l.add(conv(x, p.getActualTypeArguments()[0])); return l; }
        Class<?> c = (Class<?>) t;
        if (c == int.class || c == Integer.class) return ((Long) v).intValue();
        if (c == long.class) return v;
        if (c == double.class) return ((Number) v).doubleValue();
        if (c == char.class) return ((String) v).charAt(0);
        if (c == ListNode.class) { List<?> l = (List<?>) v; int[] a = new int[l.size()]; for (int k = 0; k < a.length; k++) a[k] = ((Long) l.get(k)).intValue(); return list(a); }
        if (c == TreeNode.class) return tree(((List<?>) v).stream().map(x -> x == null ? null : ((Long) x).intValue()).toArray());
        if (c.isArray()) { List<?> l = (List<?>) v; Object a = Array.newInstance(c.getComponentType(), l.size()); for (int k = 0; k < l.size(); k++) Array.set(a, k, conv(l.get(k), c.getComponentType())); return a; }
        return v;
    }
    public static Object call(Object sol, String in) throws Exception { return call(sol, in, null); }
    /** name picks the method when a solution has more than one public one. */
    public static Object call(Object sol, String in, String name) throws Exception {
        List<Method> ms = new ArrayList<>();
        for (Method m : sol.getClass().getDeclaredMethods()) if (Modifier.isPublic(m.getModifiers()) && !m.isSynthetic() && (name == null || m.getName().equals(name))) ms.add(m);
        if (ms.size() != 1) throw new IllegalStateException("need exactly one public method, found " + ms.size());
        Method m = ms.get(0); m.setAccessible(true);
        T p = new T(in); Object[] args = new Object[m.getParameterCount()];
        for (int k = 0; k < args.length; k++) { p.i = p.s.indexOf('=', p.i) + 1; args[k] = conv(p.value(), m.getGenericParameterTypes()[k]); }
        Object r = m.invoke(sol, args);
        if (m.getReturnType() == void.class) r = args[0];
        return r instanceof TreeNode t ? treeStr(t) : r;
    }

    // ---- runner: one line per problem on stdout ----
    static String esc(String s) { return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\t", " ").replace("\0", "") + "\""; }
    public static void main(String[] a) throws Exception {
        var out = new java.io.PrintStream(new java.io.FileOutputStream(java.io.FileDescriptor.out), true, "UTF-8");
        for (String id : a) {
            rows = new ArrayList<>(); String[] res = {"", ""};
            Thread t = new Thread(null, () -> {
                try { Method m = Class.forName(id + ".Main").getDeclaredMethod("run"); m.setAccessible(true); res[0] = str(m.invoke(null)); }
                catch (Throwable e) { Throwable c = e; while (c.getCause() != null) c = c.getCause(); res[1] = c + " at " + (c.getStackTrace().length > 0 ? c.getStackTrace()[0] : ""); }
            }, id, 1 << 26);
            t.setDaemon(true); t.start(); t.join(8000); if (t.isAlive()) res[1] = "timeout";
            StringJoiner j = new StringJoiner(",", "[", "]");
            for (String[] r : rows.subList(0, Math.min(rows.size(), 5000))) { StringJoiner k = new StringJoiner(",", "[", "]"); for (String c : r) k.add(esc(c)); j.add(k.toString()); }
            out.println("{\"id\":" + esc(id) + ",\"out\":" + esc(res[0]) + ",\"err\":" + esc(res[1]) + ",\"n\":" + rows.size() + ",\"rows\":" + j + "}");
        }
        System.exit(0);
    }
}
