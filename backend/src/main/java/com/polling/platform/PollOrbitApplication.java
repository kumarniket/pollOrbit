package com.polling.platform;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class PollOrbitApplication {
    public static void main(String[] args) {
        SpringApplication.run(PollOrbitApplication.class, args);
    }
}
