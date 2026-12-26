// The conversation for each LLD question. 'I: …' is the interviewer, 'Y: …' is you.
// slug points at the design (lld/data/designs/<slug>.js, or data/lld-rate-limiter.js here).
// extra: code for the most likely extension. Each compiles in one folder with the main solution; run names the main class.
// own: true means the design lives only in this folder, so there is no course page to link to.
var INTERVIEW = [
{
  slug: 'parking-lot', name: 'Parking lot', tests: 'Strategy for pricing, Factory for vehicles.',
  opener: 'Design the classes for a parking lot. Cars come in, take a spot, and pay when they leave.',
  clarify: [
    'Y: Which vehicles do we support, and are the spots different sizes?',
    'I: Bikes, cars and trucks. Small, medium and large spots.',
    'Y: Can a bike use a car spot if the small ones are full?',
    'I: Yes.',
    'Y: How is the price worked out, and might it change?',
    'I: By the hour today. The business changes it often.',
    'Y: Then I will keep pricing separate from the rest. Is there more than one entry gate?',
    'I: Yes, several.',
    'Y: So ==two gates must never give out the same spot==. I will leave payment and reservations out.'
  ],
  classes: [
    'Y: I look for the nouns: lot, floor, spot, vehicle, ticket. Then I ask what is likely to change. Pricing changes, so it goes behind an interface. Vehicle types grow, so each vehicle knows its own size.',
    'I: Why not a `type` field on Vehicle and a switch?',
    'Y: That switch would show up in every place that cares about size. With subclasses, a new vehicle is one new class and no old code changes.'
  ],
  flow: ['I: A car drives in. Take me through the calls.', 'Y: The gate only talks to the lot. The lot asks each floor for the first spot that fits, marks it taken, and returns a ticket.'],
  code: [
    'Y: I will write it from the inside out: size and vehicles, then the spot with `canFit`, then floor, ticket and pricing, and the lot last. I will say when I skip something.'
  ],
  deep: ['I: The gate only has the type as text, like "CAR". Where do you create the object?', 'Y: In a factory. The gate passes the text and gets a `Vehicle` back, so the word "CAR" is known in one place only.'],
  extra: [
    { name: 'Vehicle factory', run: 'VehicleFactoryDemo', text: ['A map from type name to constructor. Adding a van is one line in the map.'], expect: 'KA01 needs MEDIUM\nunknown type: SHIP', code: String.raw`import java.util.*;
import java.util.function.Function;

class VehicleFactory {
    private static final Map<String, Function<String, Vehicle>> MAKERS =
        Map.of("BIKE", Bike::new, "CAR", Car::new, "TRUCK", Truck::new);
    static Vehicle create(String type, String plate) {
        Function<String, Vehicle> maker = MAKERS.get(type);
        if (maker == null) throw new IllegalArgumentException("unknown type: " + type);
        return maker.apply(plate);
    }
}

class VehicleFactoryDemo {
    public static void main(String[] args) {
        Vehicle v = VehicleFactory.create("CAR", "KA01");
        System.out.println(v.plate() + " needs " + v.size());
        try { VehicleFactory.create("SHIP", "X"); }
        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}` },
    { name: 'Find a spot in O(1)', run: 'FreeSpotsDemo', text: ['Keep one queue of free spots per size instead of scanning. `poll` is atomic, so two gates can never get the same spot, and no big lock is needed.'], expect: 'G-S1\nG-M1\nnull', code: String.raw`import java.util.*;
import java.util.concurrent.ConcurrentLinkedQueue;

class FreeSpots {
    private final Map<SpotSize, Queue<String>> free = new EnumMap<>(SpotSize.class);
    FreeSpots() { for (SpotSize s : SpotSize.values()) free.put(s, new ConcurrentLinkedQueue<>()); }
    void add(SpotSize size, String spotId) { free.get(size).offer(spotId); }
    String take(SpotSize needed) {                       // smallest size that fits, null when full
        for (SpotSize s : SpotSize.values()) {
            if (s.ordinal() < needed.ordinal()) continue;
            String id = free.get(s).poll();
            if (id != null) return id;
        }
        return null;
    }
}

class FreeSpotsDemo {
    public static void main(String[] args) {
        FreeSpots spots = new FreeSpots();
        spots.add(SpotSize.SMALL, "G-S1");
        spots.add(SpotSize.MEDIUM, "G-M1");
        System.out.println(spots.take(SpotSize.SMALL));
        System.out.println(spots.take(SpotSize.SMALL));   // small ones are full: a bike takes a medium spot
        System.out.println(spots.take(SpotSize.LARGE));
    }
}` }
  ],
  wrap: ['Y: The lot is the single entry point, vehicles know their size, and pricing can be swapped. If traffic grew, I would replace the one lock with a queue of free spots per size.'],
  avoid: ['Starting to code before asking about sizes, gates and pricing.', 'Putting the fee formula inside `Ticket` or `ParkingLot`.', 'Forgetting that find and take must be one step when there are several gates.']
},
{
  slug: 'movie-booking', name: 'BookMyShow', tests: 'Seat locking, concurrency.',
  opener: 'Design the booking part of BookMyShow. A user picks seats for a show, pays, and gets a booking.',
  clarify: [
    'Y: Do you want the whole tree of cities, theatres and screens, or mainly the booking?',
    'I: Mainly the booking.',
    'Y: How long do we keep the seats while the user pays?',
    'I: Five minutes.',
    'Y: If the user picks three seats and one is taken, do we book the other two?',
    'I: No. All or nothing.',
    'Y: Are there different prices per seat type?',
    'I: Yes, regular and premium.',
    'Y: Then the heart of this is one rule: ==two users can never hold the same seat for the same show==. I will design around that.'
  ],
  classes: [
    'Y: Movie, show and seat are mostly data. The interesting class is the one that holds seats, so I give it its own name, `SeatLockProvider`. Payment is an interface, because the provider can change and tests need a fake one.',
    'I: Why is the hold not just a field on Seat?',
    'Y: The same seat exists in every show of the day. A hold belongs to a show and a seat together, so the key is show plus seat.'
  ],
  flow: ['I: Show me a booking from click to confirmation.', 'Y: Three steps: hold, pay, confirm. Before charging I check that the hold is still hers, because it could have run out.'],
  code: ['Y: I start with the lock, since everything depends on it. `putIfAbsent` checks and takes in one atomic step. After that, `hold` with the all-or-nothing rule, and then `confirm`.'],
  deep: ['I: Your hold never ends. What if the user closes the app?', 'Y: Right, I kept the first version short. I store an end time with each hold, and a new user can replace a hold that has run out. That also means I do not need a cleanup thread to be correct.'],
  extra: [
    { name: 'Holds that expire', run: 'ExpiringHoldsDemo', text: ['`compute` runs as one atomic step for a key, so "is it free or expired?" and "take it" cannot be split by another thread. The clock is passed in, so the test does not wait five minutes.'], expect: 'maya true\nravi false\nravi after 5 min true', code: String.raw`import java.util.concurrent.ConcurrentHashMap;
import java.util.function.LongSupplier;

class ExpiringHolds {
    private record Hold(String user, long until) {}
    private final ConcurrentHashMap<String, Hold> holds = new ConcurrentHashMap<>();
    private final LongSupplier clock;
    private final long ttlMs;
    ExpiringHolds(LongSupplier clock, long ttlMs) { this.clock = clock; this.ttlMs = ttlMs; }

    boolean hold(String showSeat, String user) {
        long now = clock.getAsLong();
        Hold mine = new Hold(user, now + ttlMs);
        Hold winner = holds.compute(showSeat, (k, old) -> old == null || old.until() <= now ? mine : old);
        return winner == mine;                            // same object: this call took the seat
    }
}

class ExpiringHoldsDemo {
    public static void main(String[] args) {
        long[] now = {0};
        ExpiringHolds holds = new ExpiringHolds(() -> now[0], 300_000);
        System.out.println("maya " + holds.hold("S1:A1", "maya"));
        System.out.println("ravi " + holds.hold("S1:A1", "ravi"));
        now[0] = 300_000;
        System.out.println("ravi after 5 min " + holds.hold("S1:A1", "ravi"));
    }
}` }
  ],
  wrap: ['Y: Holds are atomic per seat, booking is all or nothing, and payment can be swapped. With more than one server I would move the holds to Redis or to a unique row in the database, and keep the same interface.'],
  avoid: ['Writing `if (!held.containsKey(k)) held.put(k, user)`. Two threads can both pass the check.', 'One `synchronized` on the whole service, so every show waits for every other show.', 'Spending 20 minutes on City, Theatre and Screen and never reaching the seat lock.']
},
{
  slug: 'splitwise', name: 'Splitwise', tests: 'Split types, simplifying debts.',
  opener: 'Design Splitwise. Friends add shared expenses, and the app shows who owes whom.',
  clarify: [
    'Y: Which ways to split do we need?',
    'I: Equal, exact amounts and percentages. More may come.',
    'Y: If 100 rupees is split between three people, who takes the extra paisa?',
    'I: Good question. You decide.',
    'Y: I give the leftover to the first people in the list, so the parts always add up to the total. Do you want the fewest possible payments at the end?',
    'I: Do the basics first. We will come back to that.',
    'Y: Then: add an expense, three split types, and balances between each pair. I store money as ==whole numbers in the smallest unit==, never as a double.'
  ],
  classes: [
    'Y: The split type is what will grow, so each one is a strategy: it takes an amount and people, and returns a share for each person. The balance sheet only sees shares and does not care how they were made.',
    'I: How do you store who owes whom?',
    'Y: A map of maps. For each expense I write both sides, plus for one person and minus for the other. Debts in opposite directions then cancel by themselves.'
  ],
  flow: ['I: Ravi pays 500 for Maya and Sam. What is called?', 'Y: The service asks the strategy to split, then adds each share to the balance sheet.'],
  code: ['Y: The strategies first, because they are small and easy to test. Then the balance sheet, then the service that joins them. I check the input inside each strategy: exact shares must add up, percentages must be 100.'],
  deep: ['I: Now do the fewest payments. A owes B, B owes C, and so on.', 'Y: I forget who owes whom and only keep one number per person: what they get back minus what they owe. Then I match the person who owes the most with the person who is owed the most, settle as much as I can, and repeat.', 'I: Is that always the smallest number of payments?', 'Y: It needs at most n minus 1 payments, which is good in practice. The true minimum is a hard problem, NP-hard, so I would not promise it.'],
  extra: [
    { name: 'Simplify debts', run: 'SimplifyDemo', text: ['Two heaps: people who are owed and people who owe. Each round settles at least one person completely, so there are at most n − 1 payments.'], expect: 'sam pays maya 300\nravi pays maya 100', code: String.raw`import java.util.*;

class DebtSimplifier {
    private record Person(String name, int amount) {}

    // net: plus means the person is owed money, minus means they owe. The values add up to 0.
    static List<String> simplify(Map<String, Integer> net) {
        Comparator<Person> biggestFirst = Comparator.comparingInt(Person::amount).reversed();
        PriorityQueue<Person> owed = new PriorityQueue<>(biggestFirst), owes = new PriorityQueue<>(biggestFirst);
        net.forEach((name, v) -> {
            if (v > 0) owed.add(new Person(name, v));
            if (v < 0) owes.add(new Person(name, -v));
        });
        List<String> payments = new ArrayList<>();
        while (!owes.isEmpty()) {
            Person to = owed.poll(), from = owes.poll();
            int pay = Math.min(to.amount(), from.amount());
            payments.add(from.name() + " pays " + to.name() + " " + pay);
            if (to.amount() > pay) owed.add(new Person(to.name(), to.amount() - pay));
            if (from.amount() > pay) owes.add(new Person(from.name(), from.amount() - pay));
        }
        return payments;
    }
}

class SimplifyDemo {
    public static void main(String[] args) {
        DebtSimplifier.simplify(Map.of("maya", 400, "ravi", -100, "sam", -300)).forEach(System.out::println);
    }
}` }
  ],
  wrap: ['Y: Split types are strategies, balances cancel in both directions, and money is whole numbers. Next I would add groups, each with its own balance sheet and its own lock.'],
  avoid: ['Using `double` for money.', 'One big `if` on the split type inside the service.', 'Losing the leftover when 100 is split three ways.']
},
{
  slug: 'elevator', name: 'Elevator', tests: 'State pattern, scheduling.',
  opener: 'Design the software for the elevators in an office building.',
  clarify: [
    'Y: How many elevators and floors?',
    'I: Say 2 elevators and 20 floors, but do not fix the numbers.',
    'Y: I see two kinds of buttons: the ones in the hall that call a lift, and the ones inside that choose a floor. Both in scope?',
    'I: Yes.',
    'Y: What is the goal when we pick a lift: shortest wait, or saving energy?',
    'I: Shortest wait. Other buildings may want something else.',
    'Y: Then I make that choice swappable. I will leave weight limits and door sensors out. There are ==two separate decisions here: which lift answers a call, and in what order one lift visits its stops==.'
  ],
  classes: [
    'Y: An `Elevator` knows its floor, direction and stops. A controller receives the hall calls. A dispatch strategy answers "which lift?".',
    'I: Why a TreeSet for the stops?',
    'Y: It keeps floors sorted, so "the next stop above me" is one call, `ceiling`. It also ignores the same button pressed twice.'
  ],
  flow: ['I: Someone on floor 8 presses the button.', 'Y: The controller asks the strategy, the strategy picks the closest lift that is not moving away, and that lift adds floor 8 to its stops.'],
  code: ['Y: The hard part is the order of stops, so I start there. The rule is called LOOK: keep going the same way while there are stops ahead, then turn around. I move time with a `step()` method, so I can test it without waiting.'],
  deep: ['I: Why not simply go to the nearest stop every time?', 'Y: Someone far away could wait forever while new calls keep coming from nearby. With LOOK, everyone is served within one trip up and one trip down.', 'I: You use an enum for the direction. When would you use the State pattern?', 'Y: When the same event needs a different answer in each mode. With doors open, moving and maintenance, one enum turns into a switch in every method. I would then give each mode its own class.'],
  extra: [
    { name: 'State pattern for the car', run: 'CabinDemo', text: ['Each mode decides what one tick does and which mode comes next. Maintenance refuses calls without a single `if` in the cabin.'], expect: 'Idle at 0\nMoving at 0\nMoving at 1\nMoving at 2\nDoorsOpen at 2\nIdle at 2\ncall accepted: false', code: String.raw`import java.util.*;

interface CarState {
    CarState tick(Cabin c);
    default boolean acceptsCalls() { return true; }
}

class Idle implements CarState {
    public CarState tick(Cabin c) { return c.stops.isEmpty() ? this : new Moving(); }
}
class Moving implements CarState {
    public CarState tick(Cabin c) {
        if (c.stops.remove(c.floor)) return new DoorsOpen();
        if (c.stops.isEmpty()) return new Idle();
        c.goingUp = c.goingUp ? c.stops.ceiling(c.floor) != null : c.stops.floor(c.floor) == null;   // LOOK
        c.floor += c.goingUp ? 1 : -1;
        return this;
    }
}
class DoorsOpen implements CarState {
    public CarState tick(Cabin c) { return c.stops.isEmpty() ? new Idle() : new Moving(); }
}
class Maintenance implements CarState {
    public CarState tick(Cabin c) { return this; }
    public boolean acceptsCalls() { return false; }
}

class Cabin {
    int floor;
    boolean goingUp = true;
    final TreeSet<Integer> stops = new TreeSet<>();
    CarState state = new Idle();
    boolean call(int f) { return state.acceptsCalls() && stops.add(f); }
    void tick() { state = state.tick(this); }
}

class CabinDemo {
    public static void main(String[] args) {
        Cabin c = new Cabin();
        c.call(2);
        for (int i = 0; i < 6; i++) {
            System.out.println(c.state.getClass().getSimpleName() + " at " + c.floor);
            c.tick();
        }
        c.state = new Maintenance();
        System.out.println("call accepted: " + c.call(5));
    }
}` }
  ],
  wrap: ['Y: One strategy picks the lift, LOOK orders the stops, and state classes take over when there are more modes. I would test it with fixed calls and check the order of stops.'],
  avoid: ['Mixing the two decisions, which lift and which stop next, in one method.', 'Serving calls in the order they arrive, so the lift runs up and down past people.', 'Using real threads and sleep in the model. It cannot be tested.']
},
{
  slug: 'food-delivery', name: 'Food delivery or ride app core', tests: 'Observer for status updates.',
  opener: 'Design the core of an app like Swiggy. A customer orders, a rider picks it up and delivers it, and everybody sees the status.',
  clarify: [
    'Y: Who needs to know when the status changes?',
    'I: The customer, the restaurant, and later analytics.',
    'Y: So the list of listeners will grow. Until when can the customer cancel?',
    'I: Until the food is picked up.',
    'Y: How do we choose the delivery person?',
    'I: The nearest free one, for now.',
    'Y: "For now" tells me to make that swappable. I will leave payment, ratings and live maps out. Two rules: ==no illegal status jumps, and no delivery person on two orders==.'
  ],
  classes: [
    'Y: The order has a status, and the status knows which status may come next. The service is the only place that changes it. After each change it tells all listeners.',
    'I: Why not call the notification service directly?',
    'Y: Then the order code must change each time a new team wants updates. With Observer, analytics subscribes and the order service does not even know it exists.',
    'I: And if I asked for a ride app instead?',
    'Y: The same core. Order becomes Trip, the restaurant becomes the pickup point, and the states are requested, accepted, started and completed. Choosing a driver is the same strategy.'
  ],
  flow: ['I: The restaurant accepts the order. What happens?', 'Y: The strategy picks the nearest free person, we mark them busy in the same step, move the status, and tell every listener.'],
  code: ['Y: I begin with the status enum and `canMoveTo`, since that is the business rule. Then the order, then the service with one private `move` method. Every status change goes through `move`, so nothing can skip the check or forget to notify.'],
  deep: ['I: The email listener takes 2 seconds. What happens to the order?', 'Y: In this version, everyone waits. I wrap slow listeners in an async one that runs them on another thread. The order service does not change, because the wrapper is also an `OrderListener`.', 'I: A listener throws an exception.', 'Y: It must not break the order. The wrapper catches it and logs it.'],
  extra: [
    { name: 'Slow listeners on another thread', run: 'AsyncListenerDemo', text: ['It subscribes like any other listener, so the service does not change. One thread per listener keeps its updates in order. It copies the values first, because the order may change again before the listener runs.'], expect: 'order saved, not waiting\nemail: order 1 PLACED\nlistener failed: mail server down', code: String.raw`import java.util.*;
import java.util.concurrent.*;
import java.util.function.Consumer;

record StatusEvent(int orderId, OrderStatus status) {}

class AsyncListener implements OrderListener {
    private final Consumer<StatusEvent> inner;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();   // one thread keeps the order
    AsyncListener(Consumer<StatusEvent> inner) { this.inner = inner; }
    public void onStatus(Order o) {
        StatusEvent e = new StatusEvent(o.id, o.status);      // copy now: the order may change before we run
        worker.submit(() -> {
            try { inner.accept(e); }
            catch (RuntimeException ex) { System.out.println("listener failed: " + ex.getMessage()); }
        });
    }
    void close() throws InterruptedException { worker.shutdown(); worker.awaitTermination(5, TimeUnit.SECONDS); }
}

class AsyncListenerDemo {
    public static void main(String[] args) throws Exception {
        CountDownLatch saved = new CountDownLatch(1);
        AsyncListener email = new AsyncListener(e -> {
            try { saved.await(); } catch (InterruptedException ex) { return; }     // stands in for a slow mail server
            if (e.status() == OrderStatus.ACCEPTED) throw new IllegalStateException("mail server down");
            System.out.println("email: order " + e.orderId() + " " + e.status());
        });
        Restaurant r = new Restaurant("Spice Hub", new Location(0, 0));
        r.add(new MenuItem("Lassi", 60));
        OrderService service = new OrderService(List.of(new DeliveryAgent("Bela", new Location(1, 2))), new NearestAgent());
        service.subscribe(email);                             // the service sees a normal listener
        service.accept(service.place("maya", r, List.of("Lassi")));
        System.out.println("order saved, not waiting");
        saved.countDown();
        email.close();
    }
}` }
  ],
  wrap: ['Y: The enum guards the steps, a strategy picks the person, and observers get every change. On many servers the listeners would become consumers of a Kafka topic, with the same idea.'],
  avoid: ['A `setStatus` method that anyone can call with any value.', 'Calling email, SMS and analytics by name inside the order service.', 'Picking a free person and marking them busy in two separate steps.']
},
{
  slug: 'vending-machine', name: 'Vending machine', tests: 'State pattern.',
  opener: 'Design a vending machine. You put money in, choose a product, and get the product and your change.',
  clarify: [
    'Y: What should happen if the user chooses a product before paying?',
    'I: Show a message and do nothing.',
    'Y: And if there is not enough money, or the product is sold out?',
    'I: Show a message and keep the money inside, so they can add more or choose again.',
    'Y: Can they cancel and get the money back?',
    'I: Yes.',
    'Y: So ==the same button does different things depending on what happened before==. That points to the State pattern. I assume the machine always has coins for change, and I leave card payments out.'
  ],
  classes: [
    'Y: The machine holds products, stock, money and the current state. Each state has the same three actions: insert, select and cancel. The machine passes every button press to its state.',
    'I: There are only two states. Is this not too much for an enum?',
    'Y: For two states an enum is fine, and I would say so in a code review. But you asked for a design that can grow. With an enum, maintenance mode means editing a switch in every action. Here it is one new class.'
  ],
  flow: ['I: The user puts in 20 for a product that costs 30.', 'Y: Watch the state: Idle takes the money and hands over to HasMoney. Select is now answered by HasMoney, which asks for 10 more and stays where it is.'],
  code: ['Y: The interface first, then Idle and HasMoney, then the machine. I keep the money as whole numbers. The most important method is `select` in HasMoney: check stock, check money, give the product, give the change, go back to Idle.'],
  deep: ['I: Add a maintenance mode. No customer action should work.', 'Y: One new class where every action says "out of service". The machine and the other two states stay as they are. That is the test of the design.'],
  extra: [
    { name: 'Maintenance mode', run: 'MaintenanceDemo', text: ['A new state, and no change to old classes. One rule to mention: give back any money before you switch to it.'], expect: 'refund 20\nout of service\nout of service', code: String.raw`class MaintenanceState implements VendingState {
    public void insert(VendingMachine m, int amount) { refuse(); }
    public void select(VendingMachine m, String code) { refuse(); }
    public void cancel(VendingMachine m) { refuse(); }
    private void refuse() { System.out.println("out of service"); }
}

class MaintenanceDemo {
    public static void main(String[] args) {
        VendingMachine vm = new VendingMachine();
        vm.load("A1", new Product("Chips", 30), 1);
        vm.insert(20);
        vm.cancel();                                      // give money back before closing
        vm.setState(new MaintenanceState());
        vm.insert(50);
        vm.select("A1");
    }
}` }
  ],
  wrap: ['Y: Each situation is a class, the states decide what comes next, and all actions are synchronized, so money and stock stay in step. Next I would check that the machine has the coins for change before giving the product.'],
  avoid: ['Boolean flags like `hasMoney` and `isDispensing` that can contradict each other.', 'The same `switch (state)` in every method.', 'Taking the money and then finding out the product is sold out.']
},
{
  slug: 'snake-ladder', name: 'Tic Tac Toe or Snake and Ladder', tests: 'Clean classes, game loop.',
  opener: 'Build a small game: Snake and Ladder, or Tic Tac Toe if you prefer. I want clean, working code.',
  clarify: [
    'Y: I will take Snake and Ladder, and I can show how Tic Tac Toe differs. How many players?',
    'I: Two or more.',
    'Y: Must a player land exactly on the last square to win?',
    'I: Yes. If the roll is too big, they stay.',
    'Y: Do we roll again after a six?',
    'I: Not now, but make it easy to add.',
    'Y: Good. This is a small problem, so I expect you want ==clear classes, and code I can test even though the dice is random==.'
  ],
  classes: [
    'Y: A board, a dice, players and a game that runs the turns. A snake and a ladder do the same thing: land here, go there. So I keep one map of jumps instead of two classes.',
    'I: Would two classes not be more object-oriented?',
    'Y: They would have the same data and no behaviour of their own. A class should earn its place. The check that a snake goes down and a ladder goes up lives in the board.'
  ],
  flow: ['I: Play one turn for me.', 'Y: Take the player from the front of the queue, roll, move, follow a snake or ladder if there is one, check for a win, and put the player at the back.'],
  code: ['Y: The dice is an interface, so a test can give fixed rolls. The turn order is a queue: poll from the front, add to the back. It works for any number of players, with no index to keep.'],
  deep: ['I: How different is Tic Tac Toe?', 'Y: The loop is the same: take a turn, check for a win, next player. Only the board changes. The interesting part is checking the win quickly.', 'I: How do you check it without scanning the board?', 'Y: I keep a running total for each row, each column and the two diagonals. One player adds 1 and the other subtracts 1. If any total reaches 3 or minus 3, that player has won. Each move costs O(1), for any board size.'],
  extra: [
    { name: 'Tic Tac Toe with an O(1) win check', run: 'TicTacToeDemo', text: ['Works for any n × n board. The filled count gives the draw.'], expect: 'IN_PROGRESS\nIN_PROGRESS\nIN_PROGRESS\nIN_PROGRESS\ncell taken\nX_WINS', code: String.raw`enum Mark { X(1), O(-1); final int value; Mark(int v) { value = v; } }
enum Result { IN_PROGRESS, X_WINS, O_WINS, DRAW }

class TicTacToe {
    private final int n;
    private final Mark[][] grid;
    private final int[] rows, cols;
    private int diagonal, antiDiagonal, filled;
    private Mark turn = Mark.X;
    private Result result = Result.IN_PROGRESS;
    TicTacToe(int n) { this.n = n; grid = new Mark[n][n]; rows = new int[n]; cols = new int[n]; }

    Result play(int r, int c) {
        if (result != Result.IN_PROGRESS) throw new IllegalStateException("game over");
        if (grid[r][c] != null) throw new IllegalArgumentException("cell taken");
        grid[r][c] = turn;
        filled++;
        int v = turn.value;
        rows[r] += v;
        cols[c] += v;
        if (r == c) diagonal += v;
        if (r + c == n - 1) antiDiagonal += v;
        int win = v * n;                                  // n for X, -n for O
        if (rows[r] == win || cols[c] == win || diagonal == win || antiDiagonal == win)
            result = turn == Mark.X ? Result.X_WINS : Result.O_WINS;
        else if (filled == n * n) result = Result.DRAW;
        turn = turn == Mark.X ? Mark.O : Mark.X;
        return result;
    }
}

class TicTacToeDemo {
    public static void main(String[] args) {
        TicTacToe g = new TicTacToe(3);
        int[][] moves = {{0, 0}, {1, 0}, {1, 1}, {2, 0}};
        for (int[] m : moves) System.out.println(g.play(m[0], m[1]));
        try { g.play(0, 0); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
        System.out.println(g.play(2, 2));
    }
}` }
  ],
  wrap: ['Y: The dice is swappable, the board knows the jumps, and a queue runs the turns. For "roll again on a six" I would put the player back at the front of the queue instead of the back.'],
  avoid: ['Calling `new Random()` inside the game loop, so no test can repeat a game.', 'Everything in one `main` method. Clean classes are the whole point of this question.', 'Forgetting the edges: a roll that is too big, or a cell that is already taken.']
},
{
  slug: 'rate-limiter', own: true, name: 'Rate limiter', tests: 'Thread safety, swappable algorithms.',
  opener: 'Write a rate limiter class that our API can call before handling a request. One server is enough for now.',
  clarify: [
    'Y: Do we limit per user, and is the limit different for each endpoint?',
    'I: Per user, and yes, each endpoint can differ.',
    'Y: Are short bursts allowed, or must the limit be strict?',
    'I: It depends. Search can burst. Login must be strict.',
    'Y: So one algorithm is not enough, and I will make it swappable. Will many threads call it at once?',
    'I: Yes.',
    'Y: Then the points to get right are ==a safe check when two threads want the last slot, and one busy user never slowing down the others==. Sharing the count across servers is out of scope.'
  ],
  classes: [
    'Y: One interface with one method, `allow`. Token bucket and sliding window implement it. A rule is plain data, and a factory turns the rule into the right limiter.',
    'I: Explain the two algorithms.',
    'Y: Token bucket: you have a bucket of tokens that refills slowly, and each request takes one. After a quiet period you can send a small burst. Sliding window: I remember the time of each request, and count how many happened in the last second. That is exact, but it uses more memory.'
  ],
  flow: ['I: Take me through one request.', 'Y: The filter asks the service, and the service finds the limiter for the endpoint. The limiter locks only this user\'s bucket, refills it, and takes a token if there is one.'],
  code: ['Y: I pass the clock in from outside, so my test can jump ahead 500 milliseconds without sleeping. There is no refill timer: on each call I work out how many tokens were earned since the last one.'],
  deep: ['I: Prove to me that it is thread-safe.', 'Y: I would start 100 threads at the same moment, with a limit of 10 and a clock that stands still. Exactly 10 must get through. With the check and the take outside the lock, that number is sometimes higher.'],
  extra: [
    { name: 'A test with 100 threads', run: 'ConcurrencyCheck', text: ['The latch makes all threads start together, and the fixed clock means no token is earned during the test. So the answer must be exactly 10, every time.'], expect: 'allowed 10 of 100', code: String.raw`import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

class ConcurrencyCheck {
    public static void main(String[] args) throws Exception {
        RateLimiter limiter = new TokenBucketLimiter(10, 1000, () -> 0L);
        ExecutorService pool = Executors.newFixedThreadPool(100);
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger allowed = new AtomicInteger();
        for (int i = 0; i < 100; i++) {
            pool.submit(() -> {
                start.await();
                if (limiter.allow("maya")) allowed.incrementAndGet();
                return null;
            });
        }
        start.countDown();
        pool.shutdown();
        pool.awaitTermination(10, TimeUnit.SECONDS);
        System.out.println("allowed " + allowed.get() + " of 100");
    }
}` }
  ],
  wrap: ['Y: Algorithms are strategies, a factory builds them from settings, and each user has their own lock. For many servers I would add a Redis version behind the same interface.'],
  avoid: ['Making `allow` synchronized, so all users wait on one lock.', 'A background thread that refills every bucket. Working it out on each call is simpler and cheaper.', 'Calling `System.currentTimeMillis()` directly, so tests must sleep.']
},
{
  slug: 'logger', name: 'Logger', tests: 'Singleton, Chain of Responsibility.',
  opener: 'Design a logging library, something like Log4j. Other teams will use it in their code.',
  clarify: [
    'Y: Which levels do we need?',
    'I: Debug, info, warn and error.',
    'Y: Where do the logs go? Only the console, or files and other places too?',
    'I: Several places at the same time, and teams will add their own.',
    'Y: Can the level change while the program runs?',
    'I: Yes.',
    'Y: Then the important points are: ==a switched-off message costs almost nothing, it is safe with many threads, and a new destination needs no change to the logger==. I will leave file rotation out.'
  ],
  classes: [
    'Y: The logger checks the level, formats the message once, and sends it to every appender. Formatter and appender are interfaces, because teams will write their own.',
    'I: Where is the singleton?',
    'Y: Only the manager that hands out loggers by name. Asking for "payments" twice must give the same object with the same settings. The loggers themselves are normal objects, which keeps them easy to test.'
  ],
  flow: ['I: I call `debug` and the level is info. Then I call `error`.', 'Y: Debug stops at the first line, before any text is built. Error goes on: format once, then out to each appender.'],
  code: ['Y: The level check comes first in `log`. The appender list is a `CopyOnWriteArrayList`, because we read it on every message and change it almost never. The level is `volatile`, so a change is seen by all threads.'],
  deep: ['I: I have seen this solved with Chain of Responsibility. Could you do that?', 'Y: Yes. Each handler looks at the message, handles it if the level is high enough for it, and passes it to the next one. For example: console takes everything, file takes warnings, and a pager takes only errors. I use it when each destination has its own level. If every destination gets the same messages, a plain list is simpler.', 'I: Writing to disk is slow. The whole app waits.', 'Y: I wrap the slow appender in an async one. It puts lines in a queue with a fixed size, and one thread writes them. When the queue is full I must choose: drop the line, or make the caller wait. For normal logs I drop and count. For audit logs I wait.'],
  extra: [
    { name: 'Chain of Responsibility', run: 'ChainDemo', text: ['Each handler has its own level and knows the next handler. A message can be handled by more than one.'], expect: 'console: started\nconsole: disk almost full\nfile: disk almost full\nconsole: payment down\nfile: payment down\npager: payment down', code: String.raw`abstract class LogHandler {
    private final Level min;
    private LogHandler next;
    LogHandler(Level min) { this.min = min; }
    LogHandler then(LogHandler n) { next = n; return n; }        // returns the next one so calls can be chained
    final void handle(Level level, String msg) {
        if (level.ordinal() >= min.ordinal()) write(msg);
        if (next != null) next.handle(level, msg);               // always pass it on
    }
    protected abstract void write(String msg);
}

class PrintHandler extends LogHandler {
    private final String where;
    PrintHandler(String where, Level min) { super(min); this.where = where; }
    protected void write(String msg) { System.out.println(where + ": " + msg); }
}

class ChainDemo {
    public static void main(String[] args) {
        LogHandler console = new PrintHandler("console", Level.DEBUG);
        console.then(new PrintHandler("file", Level.WARN)).then(new PrintHandler("pager", Level.ERROR));
        console.handle(Level.INFO, "started");
        console.handle(Level.WARN, "disk almost full");
        console.handle(Level.ERROR, "payment down");
    }
}` },
    { name: 'Async appender', run: 'AsyncAppenderDemo', text: ['Same `Appender` interface with a queue inside. The queue has a fixed size, so a slow disk cannot fill the memory. `close` writes what is left before the program ends.'], expect: '3 lines written, 0 dropped', code: String.raw`import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

class AsyncAppender implements Appender {
    private static final String STOP = new String("stop");       // compared by identity, so no message can match it
    private final BlockingQueue<String> queue;
    private final AtomicInteger dropped = new AtomicInteger();
    private final Thread writer;
    AsyncAppender(Appender inner, int size) {
        queue = new ArrayBlockingQueue<>(size);
        writer = new Thread(() -> {
            try { for (String s = queue.take(); s != STOP; s = queue.take()) inner.append(s); }
            catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        writer.start();
    }
    public void append(String line) { if (!queue.offer(line)) dropped.incrementAndGet(); }   // full: drop, never block
    int dropped() { return dropped.get(); }
    void close() throws InterruptedException { queue.put(STOP); writer.join(); }
}

class AsyncAppenderDemo {
    public static void main(String[] args) throws Exception {
        MemoryAppender slow = new MemoryAppender();
        AsyncAppender log = new AsyncAppender(slow, 100);
        log.append("one"); log.append("two"); log.append("three");
        log.close();
        System.out.println(slow.lines.size() + " lines written, " + log.dropped() + " dropped");
    }
}` }
  ],
  wrap: ['Y: Check the level first, format once, send to many. The manager is the only singleton. For production I would make the async appender the default and show the number of dropped lines.'],
  avoid: ['Making the logger itself the singleton, so every class shares one name and one level.', 'Building the message text before checking the level.', 'An async queue with no size limit. A slow disk then ends in out of memory.']
},
{
  slug: 'lru-cache', name: 'LRU cache', tests: 'HashMap plus doubly linked list.',
  opener: 'Write a cache with a fixed size. When it is full, remove the entry that was not used for the longest time. Both `get` and `put` must be O(1).',
  clarify: [
    'Y: Does reading an entry count as using it?',
    'I: Yes.',
    'Y: And updating a key that is already there?',
    'I: Also yes.',
    'Y: Is the size a number of entries, or memory?',
    'I: A number of entries.',
    'Y: Will several threads use it?',
    'I: Start simple, but tell me what changes.',
    'Y: Then the point to solve is this: ==finding a key fast and keeping the order of use need two different structures==. I have to join them.'
  ],
  classes: [
    'Y: A HashMap finds a key in O(1) but has no order of use. A linked list keeps the order but finding a key is slow. So I use both: the map points straight to the node in the list.',
    'I: Why a doubly linked list?',
    'Y: To take a node out of the middle I must connect the one before it to the one after it. With only `next`, I would have to walk the list to find the one before.'
  ],
  flow: ['I: The cache holds a and b, and its size is 2. I put c.', 'Y: c is not in the map and the cache is full. The node next to the tail is the oldest, so I remove it from the list and from the map. Then c goes to the front.'],
  code: ['Y: First two fake nodes, a head and a tail. With them the list is never empty, so I never check for null. Then three tiny helpers: unlink, add to front, move to front. `get` and `put` become short.'],
  deep: ['I: Java already has something for this. Do you know it?', 'Y: `LinkedHashMap`. With access order on and `removeEldestEntry` overridden, it is a few lines. In real work I would use that, or Caffeine when many threads share the cache.', 'I: Then why did I ask you to write it?', 'Y: To see that I know why it is O(1), and that I can change pointers without breaking the list.'],
  extra: [
    { name: 'The short version with LinkedHashMap', run: 'ShortLruDemo', text: ['The third constructor argument, `true`, means order by use instead of order of insertion. It is not thread-safe, and even `get` changes the order, so wrap it with `Collections.synchronizedMap` if threads share it.'], expect: '{a=1, c=3}', code: String.raw`import java.util.*;

class ShortLru<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;
    ShortLru(int capacity) { super(16, 0.75f, true); this.capacity = capacity; }
    @Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) { return size() > capacity; }
}

class ShortLruDemo {
    public static void main(String[] args) {
        ShortLru<String, Integer> cache = new ShortLru<>(2);
        cache.put("a", 1);
        cache.put("b", 2);
        cache.get("a");                                   // a is now the most recent
        cache.put("c", 3);                                // so b is removed
        System.out.println(cache);
    }
}` }
  ],
  wrap: ['Y: The map finds, the list orders, and both operations are O(1). With heavy traffic I would split it into several smaller caches by key hash, each with its own lock.'],
  avoid: ['Forgetting to store the key in the node. When you remove the oldest node you need its key to clean the map.', 'Removing the entry from the list but not from the map, or the other way round.', 'Using a read lock for `get`. It moves a node, so it is a write.']
}
];
