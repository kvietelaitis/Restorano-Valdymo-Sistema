package lt.ktu.restoranas.config;

import lt.ktu.restoranas.menu.MenuCategory;
import lt.ktu.restoranas.menu.MenuItem;
import lt.ktu.restoranas.menu.MenuItemRepository;
import lt.ktu.restoranas.order.Order;
import lt.ktu.restoranas.order.OrderItem;
import lt.ktu.restoranas.order.OrderRepository;
import lt.ktu.restoranas.order.OrderStatus;
import lt.ktu.restoranas.restaurant.Restaurant;
import lt.ktu.restoranas.restaurant.RestaurantRepository;
import lt.ktu.restoranas.user.Role;
import lt.ktu.restoranas.user.User;
import lt.ktu.restoranas.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

/** Fills an empty database with demo data (disable with app.seed=false). */
@Component
@ConditionalOnProperty(name = "app.seed", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final RestaurantRepository restaurants;
    private final MenuItemRepository menuItems;
    private final OrderRepository orders;
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(RestaurantRepository restaurants, MenuItemRepository menuItems, OrderRepository orders,
                      UserRepository users, PasswordEncoder passwordEncoder) {
        this.restaurants = restaurants;
        this.menuItems = menuItems;
        this.orders = orders;
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (users.count() == 0) {
            // Demo accounts (passwords are listed in README.md)
            user("admin@smukle.lt", "Administratorius", "Admin123!", Role.ADMIN);
            user("jonas@pastas.lt", "Jonas", "Jonas123!", Role.CLIENT);
            user("ona@pastas.lt", "Ona", "Ona12345!", Role.CLIENT);
            user("ruta@pastas.lt", "Rūta", "Ruta1234!", Role.CLIENT);
            log.info("Seeded demo users: {}", users.count());
        }
        if (restaurants.count() > 0) {
            return;
        }
        User jonas = users.findByEmailIgnoreCase("jonas@pastas.lt").orElse(null);
        User ona = users.findByEmailIgnoreCase("ona@pastas.lt").orElse(null);
        User ruta = users.findByEmailIgnoreCase("ruta@pastas.lt").orElse(null);

        // One restaurant chain ("Smuklė"), each record is a separate location with its own menu and orders.
        Restaurant senamiestis = restaurant("Smuklė Senamiestis",
                "Pirmoji tinklo vieta Kauno senamiestyje, jauki salė rūsyje.",
                "Vilniaus g. 34, Kaunas", "+370 612 34567", "senamiestis@smukle.lt",
                "I–V 11:00–22:00, VI–VII 12:00–23:00");
        Restaurant laisves = restaurant("Smuklė Laisvės alėja",
                "Didžiausia tinklo vieta su vasaros terasa Kauno centre.",
                "Laisvės al. 81, Kaunas", "+370 698 76543", "laisves@smukle.lt",
                "Kasdien 10:00–22:00");
        Restaurant klaipeda = restaurant("Smuklė Klaipėda",
                "Tinklo vieta Klaipėdos senamiestyje, meniu papildytas žuvies patiekalais.",
                "Tiltų g. 12, Klaipėda", "+370 655 11223", "klaipeda@smukle.lt",
                "II–VII 12:00–22:00, I nedirba");

        // Kaunas, Senamiestis (menu item ids 1–6; #4 is unavailable)
        MenuItem cepelinai = item(senamiestis, "Cepelinai su mėsa", "Du didžkukuliai su spirgučių padažu ir grietine.", "9.50", MenuCategory.MAIN, true);
        MenuItem saltibarsciai = item(senamiestis, "Šaltibarščiai", "Su karštomis bulvėmis ir krapais.", "5.90", MenuCategory.SOUP, true);
        MenuItem kepta = item(senamiestis, "Kepta duona su sūriu", "Česnakinė duona su lydytu sūriu.", "4.80", MenuCategory.APPETIZER, true);
        item(senamiestis, "Vėdarai", "Bulviniai vėdarai su kopūstais.", "8.70", MenuCategory.MAIN, false);
        MenuItem sakotis = item(senamiestis, "Šakotis su ledais", "Tradicinis šakotis ir vaniliniai ledai.", "4.20", MenuCategory.DESSERT, true);
        MenuItem gira = item(senamiestis, "Naminė gira", "0,5 l.", "2.50", MenuCategory.DRINK, true);

        // Kaunas, Laisvės alėja (ids 7–11)
        MenuItem cepelinaiL = item(laisves, "Cepelinai su mėsa", "Du didžkukuliai su spirgučių padažu ir grietine.", "9.90", MenuCategory.MAIN, true);
        MenuItem saltibarsciaiL = item(laisves, "Šaltibarščiai", "Su karštomis bulvėmis ir krapais.", "5.90", MenuCategory.SOUP, true);
        item(laisves, "Kibinai su aviena", "2 vnt., su sultiniu.", "6.40", MenuCategory.APPETIZER, true);
        MenuItem silke = item(laisves, "Silkė su bulvėmis", "Silkės filė su svogūnais ir virtomis bulvėmis.", "7.80", MenuCategory.MAIN, true);
        MenuItem giraL = item(laisves, "Naminė gira", "0,5 l.", "2.70", MenuCategory.DRINK, true);

        // Klaipėda (ids 12–15)
        MenuItem cepelinaiK = item(klaipeda, "Cepelinai su mėsa", "Du didžkukuliai su spirgučių padažu ir grietine.", "9.50", MenuCategory.MAIN, true);
        MenuItem zuviene = item(klaipeda, "Žuvienė", "Trijų rūšių žuvies sriuba.", "7.20", MenuCategory.SOUP, true);
        MenuItem rukyta = item(klaipeda, "Karštai rūkyta žuvis", "Vietinė žuvis su ruginės duonos skrebučiais.", "11.80", MenuCategory.MAIN, true);
        item(klaipeda, "Šakotis su ledais", "Tradicinis šakotis ir vaniliniai ledai.", "4.20", MenuCategory.DESSERT, true);

        order(senamiestis, jonas, 4, "Jonas", "Be grietinės", OrderStatus.PREPARING, 50,
                line(cepelinai, 2), line(gira, 2));
        order(senamiestis, null, 7, null, "Alergija riešutams", OrderStatus.PENDING, 5,
                line(saltibarsciai, 1), line(kepta, 1), line(sakotis, 1));
        order(senamiestis, ona, 2, "Ona", null, OrderStatus.SERVED, 180,
                line(cepelinai, 1), line(sakotis, 2));
        order(laisves, null, 1, "Mantas", "Terasoje", OrderStatus.ACCEPTED, 15,
                line(cepelinaiL, 1), line(giraL, 1));
        order(laisves, null, null, "Eglė", "Išsinešimui", OrderStatus.READY, 25,
                line(silke, 1), line(saltibarsciaiL, 2));
        order(klaipeda, null, 3, null, null, OrderStatus.CANCELLED, 300,
                line(rukyta, 1));
        order(klaipeda, ruta, 5, "Rūta", "Prie lango", OrderStatus.PENDING, 2,
                line(zuviene, 2), line(cepelinaiK, 2));

        log.info("Seeded demo data: {} restaurants, {} menu items, {} orders",
                restaurants.count(), menuItems.count(), orders.count());
    }

    private Restaurant restaurant(String name, String description, String address, String phone,
                                  String email, String hours) {
        Restaurant r = new Restaurant();
        r.setName(name);
        r.setDescription(description);
        r.setAddress(address);
        r.setPhone(phone);
        r.setEmail(email);
        r.setOpeningHours(hours);
        return restaurants.save(r);
    }

    private MenuItem item(Restaurant r, String name, String description, String price,
                          MenuCategory category, boolean available) {
        MenuItem m = new MenuItem();
        m.setRestaurant(r);
        m.setName(name);
        m.setDescription(description);
        m.setPrice(new BigDecimal(price));
        m.setCategory(category);
        m.setAvailable(available);
        return menuItems.save(m);
    }

    private static OrderItem line(MenuItem m, int quantity) {
        return new OrderItem(m.getId(), m.getName(), m.getPrice(), quantity);
    }

    private void user(String email, String name, String password, Role role) {
        User u = new User();
        u.setEmail(email);
        u.setName(name);
        u.setPasswordHash(passwordEncoder.encode(password));
        u.setRole(role);
        users.save(u);
    }

    private void order(Restaurant r, User customer, Integer table, String customerName, String note, OrderStatus status,
                       int minutesAgo, OrderItem... lines) {
        Order o = new Order();
        o.setRestaurant(r);
        o.setCustomer(customer);
        o.setTableNumber(table);
        o.setCustomerName(customerName);
        o.setNote(note);
        o.setStatus(status);
        o.setCreatedAt(OffsetDateTime.now().minusMinutes(minutesAgo));
        o.replaceItems(List.of(lines));
        orders.save(o);
    }
}
