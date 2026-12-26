package h;
import java.lang.reflect.*;
import java.util.*;

/** Runs inside the traced program. Turns the objects a solution can see into JSON, for Tracer. */
public class Snap {
    static Map<Object, Integer> ids = new IdentityHashMap<>();
    static Deque<Object> todo;

    /** {"v":[value of each root],"h":{id: object}}. Objects are written as {"r":id} and described once in h. */
    public static String snap(Object[] roots) {
        todo = new ArrayDeque<>(); Set<Integer> seen = new HashSet<>();
        StringBuilder sb = new StringBuilder("{\"v\":[");
        for (int i = 0; i < roots.length; i++) sb.append(i > 0 ? "," : "").append(val(roots[i]));
        sb.append("],\"h\":{"); boolean first = true;
        while (!todo.isEmpty() && seen.size() < 500) {
            Object o = todo.poll(); int id = ids.get(o);
            if (!seen.add(id)) continue;
            sb.append(first ? "" : ",").append('"').append(id).append("\":").append(body(o)); first = false;
        }
        return sb.append("}}").toString();
    }
    static String val(Object o) {
        if (o == null) return "null";
        if (o instanceof Boolean || o instanceof Integer || o instanceof Short || o instanceof Byte) return o.toString();
        if (o instanceof Long l) return l == Long.MAX_VALUE ? "\"∞\"" : l == Long.MIN_VALUE ? "\"-∞\"" : Math.abs(l) > 1L << 52 ? "\"" + l + "\"" : l.toString();
        if (o instanceof Double || o instanceof Float) { double d = ((Number) o).doubleValue(); return Double.isInfinite(d) || d == Double.MAX_VALUE ? (d > 0 ? "\"∞\"" : "\"-∞\"") : Double.isNaN(d) ? "\"NaN\"" : "" + Math.round(d * 1e5) / 1e5; }
        if (o instanceof Character) return T.esc(o.toString());
        if (o instanceof String s) return T.esc(s.length() > 200 ? s.substring(0, 200) + "…" : s);
        ids.putIfAbsent(o, ids.size() + 1); todo.add(o);
        return "{\"r\":" + ids.get(o) + "}";
    }
    static String list(Iterable<?> it, int max) {
        StringJoiner j = new StringJoiner(",", "[", "]"); int n = 0;
        for (Object x : it) { if (n++ == max) break; j.add(val(x)); }
        return j.toString();
    }
    static String body(Object o) {
        Class<?> c = o.getClass(); String t = c.getSimpleName();
        if (c.isArray()) {
            int n = Array.getLength(o); String head = "{\"k\":\"arr\",\"t\":\"" + t + "\",\"n\":" + n;
            if (n > 12 && o instanceof Object[] kids && !(o instanceof String[])) {       // children of a trie node: only the used ones
                StringJoiner j = new StringJoiner(",", "[", "]"); int used = 0;
                for (int i = 0; i < n; i++) if (kids[i] != null) { j.add("[" + i + "," + val(kids[i]) + "]"); used++; }
                if (used < n / 2) return head + ",\"d\":null,\"z\":" + j + "}";
            }
            List<Object> l = new ArrayList<>(n); for (int i = 0; i < n; i++) l.add(Array.get(o, i));
            if (n <= 64) return head + ",\"v\":" + list(l, 64) + "}";
            Map<Object, Integer> count = new HashMap<>(); Object mode = l.get(0);
            for (Object x : l) if (count.merge(x, 1, Integer::sum) > count.getOrDefault(mode, 0)) mode = x;
            StringJoiner j = new StringJoiner(",", "[", "]"); int k = 0;
            for (int i = 0; i < n && k < 60; i++) if (!Objects.equals(l.get(i), mode)) { j.add("[" + i + "," + val(l.get(i)) + "]"); k++; }
            return head + ",\"d\":" + val(mode) + ",\"z\":" + j + "}";
        }
        if (o instanceof StringBuilder || o instanceof StringBuffer) return "{\"k\":\"sb\",\"v\":" + T.esc(o.toString()) + "}";
        if (o instanceof PriorityQueue<?>) {
            try {
                Field f = PriorityQueue.class.getDeclaredField("queue"); f.setAccessible(true);
                Object[] q = (Object[]) f.get(o); int n = ((PriorityQueue<?>) o).size();
                return "{\"k\":\"heap\",\"v\":" + list(Arrays.asList(q).subList(0, n), 80) + "}";
            } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
        }
        if (o instanceof Map<?, ?> m) {
            StringJoiner j = new StringJoiner(",", "[", "]"); int n = 0;
            for (Map.Entry<?, ?> e : m.entrySet()) { if (n++ == 80) break; j.add("[" + val(e.getKey()) + "," + val(e.getValue()) + "]"); }
            return "{\"k\":\"map\",\"t\":\"" + t + "\",\"v\":" + j + "}";
        }
        if (o instanceof Set<?> s) return "{\"k\":\"set\",\"t\":\"" + t + "\",\"v\":" + list(s, 80) + "}";
        if (o instanceof Stack<?> || o instanceof Deque<?>) return "{\"k\":\"deque\",\"t\":\"" + t + "\",\"v\":" + list((Collection<?>) o, 80) + "}";
        if (o instanceof Collection<?> l) return "{\"k\":\"list\",\"v\":" + list(l, 80) + "}";
        if (o instanceof Map.Entry<?, ?> e) return "{\"k\":\"pair\",\"v\":[" + val(e.getKey()) + "," + val(e.getValue()) + "]}";
        if (c.getName().startsWith("java.") || c.getName().startsWith("jdk.") || c.isSynthetic()) return "{\"k\":\"x\",\"t\":" + T.esc(t) + "}";
        StringJoiner j = new StringJoiner(",", "{", "}");
        for (Field f : c.getDeclaredFields()) {
            if (f.isSynthetic()) continue;
            boolean st = Modifier.isStatic(f.getModifiers());
            if (st && !t.equals("Solution") && !t.equals("Trie") && !t.equals("Codec")) continue;
            try { f.setAccessible(true); j.add(T.esc(f.getName()) + ":" + val(f.get(o))); } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
        }
        return "{\"k\":\"obj\",\"t\":" + T.esc(t) + ",\"f\":" + j + "}";
    }

    /** Runs every package twice: once so Tracer can count the steps, once to record them. */
    public static void main(String[] a) throws Exception {
        for (String id : a) for (int pass = 0; pass < 2; pass++) {
            ids.clear();
            String[] res = {"", ""};
            try { Method m = Class.forName(id + ".Main").getDeclaredMethod("run"); m.setAccessible(true); res[0] = T.str(m.invoke(null)); }
            catch (Throwable e) { Throwable c = e; while (c.getCause() != null) c = c.getCause(); res[1] = c.toString(); }
            done(id, res[0], res[1]);
        }
    }
    /** Tracer stops here to read the result. */
    static void done(String id, String out, String err) { }
}
