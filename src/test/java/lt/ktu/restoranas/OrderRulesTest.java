package lt.ktu.restoranas;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Who may change which order, against the seeded demo data (H2 + Flyway, see DataSeeder). */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
class OrderRulesTest {

    private static final String ORDERS = "/api/restaurants/1/orders";

    @Autowired
    MockMvc mvc;

    @Test
    void clientCanCancelOwnPendingOrder() throws Exception {
        String jonas = login("jonas@pastas.lt", "Jonas123!");
        String created = mvc.perform(json(post(ORDERS), jonas, """
                        {"items": [{"menuItemId": 1, "quantity": 1}]}"""))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        int id = JsonPath.read(created, "$.id");

        mvc.perform(json(put(ORDERS + "/" + id), jonas, cancel())).andExpect(status().isOk());
    }

    @Test
    void clientCannotCancelOrderAlreadyBeingPrepared() throws Exception {
        String jonas = login("jonas@pastas.lt", "Jonas123!");
        int id = firstOrderId(jonas, "PREPARING");

        mvc.perform(json(put(ORDERS + "/" + id), jonas, cancel())).andExpect(status().isUnprocessableEntity());
    }

    @Test
    void waiterCannotChangeOrderOfAnotherRestaurant() throws Exception {
        int id = firstOrderId(login("jonas@pastas.lt", "Jonas123!"), "PREPARING");
        String mantas = login("mantas@smukle.lt", "Padavejas1!"); // works at restaurant 2

        mvc.perform(json(put(ORDERS + "/" + id), mantas, cancel())).andExpect(status().isForbidden());
    }

    @Test
    void loginIsLockedAfterTooManyWrongPasswords() throws Exception {
        for (int i = 0; i < 5; i++) {
            mvc.perform(loginRequest("ruta@pastas.lt", "wrong")).andExpect(status().isUnauthorized());
        }
        // even the right password is refused while locked
        mvc.perform(loginRequest("ruta@pastas.lt", "Ruta1234!")).andExpect(status().isTooManyRequests());
    }

    private int firstOrderId(String token, String status) throws Exception {
        String list = mvc.perform(get(ORDERS).param("status", status).header("Authorization", "Bearer " + token))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(list, "$[0].id");
    }

    private String login(String email, String password) throws Exception {
        String body = mvc.perform(loginRequest(email, password))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.accessToken");
    }

    private static MockHttpServletRequestBuilder loginRequest(String email, String password) {
        return post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\": \"" + email + "\", \"password\": \"" + password + "\"}");
    }

    private static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder req, String token, String body) {
        return req.header("Authorization", "Bearer " + token).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private static String cancel() {
        return "{\"status\": \"CANCELLED\"}";
    }
}
