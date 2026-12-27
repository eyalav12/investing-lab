package com.investinglab.marketdata.health;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

@SpringBootTest
@Testcontainers
@AutoConfigureMockMvc
class HealthEndpointTests {

    @Autowired
    private MockMvcTester mockMvcTester;

    // Same image as docker-compose.yaml, so tests and local runs use the same Postgres.
    private static final DockerImageName POSTGRES_IMAGE =
            DockerImageName.parse("timescale/timescaledb:2.32.2-pg18").asCompatibleSubstituteFor("postgres");

    @Container
    @ServiceConnection
    static final PostgreSQLContainer postgreSQLContainer = new PostgreSQLContainer(POSTGRES_IMAGE);

    @Test
    void livenessIsUp() {
        assertThat(mockMvcTester.get().uri("/actuator/health/liveness"))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$.status")
                .isEqualTo("UP");
    }

    @Test
    void readinessIsUpWhenDatabaseIsReachable() {
        var response = assertThat(mockMvcTester.get().uri("/actuator/health/readiness"))
                .hasStatusOk()
                .bodyJson();

        response.extractingPath("$.status").isEqualTo("UP");
        response.extractingPath("$.components.db.status").isEqualTo("UP");
    }
}
