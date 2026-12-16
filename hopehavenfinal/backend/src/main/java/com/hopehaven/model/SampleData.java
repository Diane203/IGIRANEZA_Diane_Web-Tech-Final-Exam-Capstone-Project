package com.hopehaven.model;

import com.hopehaven.repository.ChildRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

import java.time.LocalDate;

@Configuration
public class SampleData {

    @Bean
    @Order(1)
    CommandLineRunner loadSampleChildren(ChildRepository children) {
        return args -> {
            if (children.count() > 0) {
                return;
            }

            LocalDate today = LocalDate.now();
            children.save(new Child("Aline Uwase", today.minusYears(9).minusMonths(2), Gender.GIRL,
                    null, "Routine check-up completed. Doing well.", "Kigali Primary School",
                    "Primary 4", today.plusDays(3), ChildStatus.ACTIVE));
            children.save(new Child("Jean Claude Niyonsenga", today.minusYears(12).minusMonths(5), Gender.BOY,
                    "Mobility support", "Physiotherapy review scheduled.", "Ubumwe Community School",
                    "Primary 6", today.plusDays(8), ChildStatus.ACTIVE));
            children.save(new Child("Mireille Ingabire", today.minusYears(7).minusMonths(8), Gender.GIRL,
                    null, "Seasonal allergies; care plan on file.", "Kigali Primary School",
                    "Primary 2", today.plusDays(14), ChildStatus.ACTIVE));
            children.save(new Child("Emmanuel Habimana", today.minusYears(15).minusMonths(1), Gender.BOY,
                    null, "Annual health review due.", "Ecole Secondaire de Kigali",
                    "Senior 2", today.plusDays(1), ChildStatus.ACTIVE));
            children.save(new Child("Diane Mukamana", today.minusYears(10).minusMonths(4), Gender.GIRL,
                    "Hearing support", "Hearing assessment booked; interpreter arranged.",
                    "Ubumwe Community School", "Primary 5", today.plusDays(21), ChildStatus.ACTIVE));
        };
    }
}
