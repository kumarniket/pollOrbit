package com.polling.platform.migration;

import org.h2.tools.RunScript;
import org.junit.jupiter.api.Test;

import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

import static org.junit.jupiter.api.Assertions.assertEquals;

class IndianDistrictMigrationTest {
    @Test
    void seedsAllStatesAndUnionTerritoriesWithTheirDistricts() throws Exception {
        try (Connection connection = DriverManager.getConnection(
                "jdbc:h2:mem:indian_district_migration;MODE=PostgreSQL", "sa", "")) {
            runMigration(connection, "db/migration/V3__create_location_tables.sql");
            runMigration(connection, "db/migration/V7__seed_sample_districts.sql");
            runMigration(connection, "db/migration/V8__seed_indian_districts.sql");

            assertEquals(36, queryCount(connection, "SELECT COUNT(*) FROM states"));
            assertEquals(790, queryCount(connection, "SELECT COUNT(*) FROM districts"));
            assertEquals(36, queryCount(connection,
                    "SELECT COUNT(DISTINCT state_id) FROM districts"));
            assertEquals(8, queryCount(connection,
                    "SELECT COUNT(*) FROM districts d JOIN states s ON s.id = d.state_id WHERE s.name = 'Ladakh'"));

            runMigration(connection, "db/migration/V8__seed_indian_districts.sql");
            assertEquals(36, queryCount(connection, "SELECT COUNT(*) FROM states"));
            assertEquals(790, queryCount(connection, "SELECT COUNT(*) FROM districts"));
        }
    }

    private void runMigration(Connection connection, String resourcePath) throws Exception {
        try (InputStream input = getClass().getClassLoader().getResourceAsStream(resourcePath)) {
            if (input == null) {
                throw new IllegalStateException("Migration resource not found: " + resourcePath);
            }
            try (InputStreamReader reader = new InputStreamReader(input, StandardCharsets.UTF_8)) {
                RunScript.execute(connection, reader);
            }
        }
    }

    private int queryCount(Connection connection, String sql) throws Exception {
        try (Statement statement = connection.createStatement();
             ResultSet resultSet = statement.executeQuery(sql)) {
            resultSet.next();
            return resultSet.getInt(1);
        }
    }
}
