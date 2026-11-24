package com.kreya.seed;

import com.kreya.model.entity.*;
import com.kreya.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) return;

        User admin = User.builder()
                .name("Kreya Admin")
                .email("admin@kreya.com")
                .password(passwordEncoder.encode("admin123"))
                .role(User.Role.ADMIN)
                .build();
        userRepository.save(admin);

        User demo = User.builder()
                .name("Demo Customer")
                .email("demo@kreya.com")
                .password(passwordEncoder.encode("demo123"))
                .role(User.Role.CUSTOMER)
                .build();
        userRepository.save(demo);

        String[] names = {"Honey", "Dry Fruits", "Oils & Ghee", "Herbal Teas", "Spices"};
        Category[] cats = new Category[names.length];
        for (int i = 0; i < names.length; i++) {
            cats[i] = categoryRepository.save(Category.builder().name(names[i]).build());
        }

        Object[][] products = {
            {"Raw Wildforest Honey 500g", "Pure raw honey, unfiltered and unprocessed.", "699", "899", 50, cats[0], true},
            {"Sidr Honey 250g", "Premium sidr honey from Kashmir.", "1299", "1599", 30, cats[0], true},
            {"Almonds (Badam) 500g", "Premium California almonds, skin-on.", "549", "699", 100, cats[1], true},
            {"Mixed Dry Fruits 1kg", "Cashews, raisins, apricots and more.", "899", "1099", 60, cats[1], true},
            {"Desi Ghee 1L", "Traditional bilona ghee.", "649", "799", 40, cats[2], false},
            {"Cold-Pressed Mustard Oil 1L", "Kachi ghani mustard oil.", "349", "449", 80, cats[2], false},
            {"Tulsi Green Tea 100 bags", "Organic tulsi green tea.", "299", "399", 120, cats[3], true},
            {"Kashmiri Kahwa 100g", "Traditional kahwa blend with saffron.", "449", "549", 45, cats[3], false},
            {"Turmeric Powder 200g", "High-curcumin Lakadong turmeric.", "249", "349", 90, cats[4], true},
            {"Cinnamon Sticks 100g", "Ceylon cinnamon sticks.", "199", "299", 75, cats[4], false},
        };

        for (Object[] p : products) {
            productRepository.save(Product.builder()
                    .name((String) p[0])
                    .description((String) p[1])
                    .price(new BigDecimal((String) p[2]))
                    .mrp(new BigDecimal((String) p[3]))
                    .stock((Integer) p[4])
                    .category((Category) p[5])
                    .featured((Boolean) p[6])
                    .imageUrl("https://placehold.co/600x600/F5F0E6/174D20?text=" + ((String) p[0]).replace(" ", "+"))
                    .build());
        }
    }
}
