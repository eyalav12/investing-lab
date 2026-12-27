package com.investinglab.trading.health;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.apache.kafka.clients.admin.AdminClientConfig;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.Status;
import org.springframework.kafka.core.KafkaAdmin;

// No Spring and no Docker: we create the class with "new" and call it directly.
class KafkaHealthIndicatorTests {

    // Nothing listens on port 1, so this acts like a broker that is down.
    private static final String UNREACHABLE_BROKER = "localhost:1";

    @Test
    @Timeout(10) // seconds. Our limit is 3; Kafka's default is 60, so this fails if our limit is lost.
    void isDownWhenBrokerIsUnreachable() {
        // given
        var kafkaAdmin = new KafkaAdmin(Map.of(AdminClientConfig.BOOTSTRAP_SERVERS_CONFIG, UNREACHABLE_BROKER));
        var indicator = new KafkaHealthIndicator(kafkaAdmin);

        // when
        Health health = indicator.health();

        // then
        assertThat(health.getStatus()).isEqualTo(Status.DOWN);
        assertThat(health.getDetails().get("error").toString()).contains("TimeoutException");
    }
}
