package com.investinglab.trading.health;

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

// Kafka is "down" in all these tests: nothing listens on port 1. So they never depend on a local Kafka.
@SpringBootTest(properties = "spring.kafka.bootstrap-servers=localhost:1")
@AutoConfigureMockMvc
@Testcontainers
class HealthEndpointTests {

    // Same image as docker-compose.yaml, so tests and local runs use the same Postgres.
    private static final DockerImageName POSTGRES_IMAGE =
            DockerImageName.parse("timescale/timescaledb:2.32.2-pg18").asCompatibleSubstituteFor("postgres");

    @Container
    @ServiceConnection
    static final PostgreSQLContainer postgres = new PostgreSQLContainer(POSTGRES_IMAGE);

    @Autowired
    private MockMvcTester mvc;

    @Test
    void livenessIsUp() {
        assertThat(mvc.get().uri("/actuator/health/liveness"))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$.status")
                .isEqualTo("UP");
    }

    @Test
    void readinessIsUpWhenDatabaseIsReachable() {
        var response = assertThat(mvc.get().uri("/actuator/health/readiness"))
                .hasStatusOk()
                .bodyJson();

        response.extractingPath("$.status").isEqualTo("UP");
        response.extractingPath("$.components.db.status").isEqualTo("UP");
    }

    // ADR 0006: orders still work without Kafka (events wait in the outbox), so it must not be part of readiness.
    @Test
    void readinessStaysUpWhenKafkaIsDown() {
        assertThat(mvc.get().uri("/actuator/health/readiness"))
                .hasStatusOk()
                .bodyJson()
                .doesNotHavePath("$.components.kafka");
    }
}
