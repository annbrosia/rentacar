package dev.ana.rentacar;

import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

public class AbstractContainerBaseTest {

    protected static final PostgreSQLContainer<?> POSTGRES;

    static {
        POSTGRES =
                new PostgreSQLContainer<>(
                        DockerImageName.parse("postgres:15-alpine")
                                .asCompatibleSubstituteFor("postgres"));
        POSTGRES.start();
    }
}
