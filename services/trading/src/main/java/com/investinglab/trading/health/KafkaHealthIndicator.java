package com.investinglab.trading.health;

import java.util.Collection;
import java.util.concurrent.TimeUnit;

import org.apache.kafka.clients.admin.Admin;
import org.apache.kafka.clients.admin.DescribeClusterOptions;
import org.apache.kafka.clients.admin.DescribeClusterResult;
import org.apache.kafka.common.Node;
import org.springframework.boot.health.contributor.AbstractHealthIndicator;
import org.springframework.boot.health.contributor.Health;
import org.springframework.kafka.core.KafkaAdmin;
import org.springframework.stereotype.Component;

/**
 * Shows Kafka as "kafka" in /actuator/health (the bean name without "HealthIndicator").
 * Not part of readiness: orders still work when Kafka is down, events wait in the outbox (ADR 0006).
 */
@Component
public class KafkaHealthIndicator extends AbstractHealthIndicator {

    private static final int TIMEOUT_MS = 3000;

    // Spring's wrapper around the Kafka settings (spring.kafka.* in application.yaml). Created by Boot.
    private final KafkaAdmin kafkaAdmin;

    public KafkaHealthIndicator(KafkaAdmin kafkaAdmin) {
        this.kafkaAdmin = kafkaAdmin;
    }

    @Override
    protected void doHealthCheck(Health.Builder builder) throws Exception {
        // A new client per check, closed by try-with-resources. Fine here: /health is not polled often.
        try (Admin admin = Admin.create(kafkaAdmin.getConfigurationProperties())) {
            DescribeClusterResult cluster = admin.describeCluster(new DescribeClusterOptions().timeoutMs(TIMEOUT_MS));

            // get() waits for the broker's answer; it throws if there is none in time,
            // and AbstractHealthIndicator turns the exception into DOWN.
            String clusterId = cluster.clusterId().get(TIMEOUT_MS, TimeUnit.MILLISECONDS);
            Collection<Node> nodes = cluster.nodes().get(TIMEOUT_MS, TimeUnit.MILLISECONDS);

            builder.up()
                    .withDetail("clusterId", clusterId)
                    .withDetail("nodes", nodes.size());
        }
    }
}
