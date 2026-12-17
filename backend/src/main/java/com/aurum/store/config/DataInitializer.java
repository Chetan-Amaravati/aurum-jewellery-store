package com.aurum.store.config;

import com.aurum.store.entity.Category;
import com.aurum.store.entity.Product;
import com.aurum.store.entity.ProductImage;
import com.aurum.store.entity.Role;
import com.aurum.store.entity.User;
import com.aurum.store.repository.CategoryRepository;
import com.aurum.store.repository.ProductRepository;
import com.aurum.store.repository.UserRepository;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds initial users, 3 jewellery categories, and 24 products only when tables are empty.
 */
@Component
@RequiredArgsConstructor
@Profile("dev")
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataInitializer implements CommandLineRunner {

	private final UserRepository userRepository;
	private final CategoryRepository categoryRepository;
	private final ProductRepository productRepository;
	private final PasswordEncoder passwordEncoder;

	@Value("${app.upload.dir:uploads}")
	private String uploadDir;
	@Value("${SEED_ADMIN_EMAIL:}")
	private String adminEmail;
	@Value("${SEED_ADMIN_PASSWORD:}")
	private String adminPassword;
	@Value("${SEED_CUSTOMER_EMAIL:}")
	private String customerEmail;
	@Value("${SEED_CUSTOMER_PASSWORD:}")
	private String customerPassword;

	@Override
	@Transactional
	public void run(String... args) throws IOException {
		seedUsers();
		seedCategoriesAndProducts();
	}

	private void seedUsers() {
		if (userRepository.count() > 0) {
			return;
		}
		if (adminEmail.isBlank() || adminPassword.isBlank()) {
			throw new IllegalStateException("SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD are required when demo seeding is enabled");
		}
		userRepository.save(User.builder()
			.name("Aurum Admin")
			.email(adminEmail.trim().toLowerCase())
			.passwordHash(passwordEncoder.encode(adminPassword))
			.phone("9876543210")
			.role(Role.ADMIN)
			.build());

		if (customerEmail.isBlank() || customerPassword.isBlank()) {
			return;
		}
		userRepository.save(User.builder()
			.name("Aarohi Sharma")
			.email(customerEmail.trim().toLowerCase())
			.passwordHash(passwordEncoder.encode(customerPassword))
			.phone("9876501234")
			.role(Role.CUSTOMER)
			.build());
	}

	private void seedCategoriesAndProducts() throws IOException {
		if (categoryRepository.count() > 0 || productRepository.count() > 0) {
			return;
		}

		Path seedDir = Paths.get(uploadDir, "seed").toAbsolutePath().normalize();
		Files.createDirectories(seedDir);

		Category gold = categoryRepository.save(Category.builder()
			.name("Gold Ornaments")
			.slug("gold")
			.description("Handcrafted 22K BIS hallmarked gold necklaces, bangles, jhumkas, and bridal heirlooms.")
			.imageUrl(createSvgPlaceholder(seedDir, "cat-gold.svg", "Gold Ornaments", "22K BIS Hallmark", "#5A1020", "#D4AF37"))
			.build());

		Category silver = categoryRepository.save(Category.builder()
			.name("Silver Ornaments")
			.slug("silver")
			.description("925 sterling silver anklets, oxidized chokers, bracelets, and pooja artefacts.")
			.imageUrl(createSvgPlaceholder(seedDir, "cat-silver.svg", "Silver Ornaments", "925 Sterling Craft", "#24303C", "#C0C7CE"))
			.build());

		Category diamond = categoryRepository.save(Category.builder()
			.name("Diamond Jewellery")
			.slug("diamond")
			.description("IGI-certified natural diamond solitaires, tennis bracelets, and 18K fine sets.")
			.imageUrl(createSvgPlaceholder(seedDir, "cat-diamond.svg", "Diamond Jewellery", "18K & VVS1 Certified", "#1B1B2F", "#E6F2FF"))
			.build());

		seedCategoryProducts(seedDir, gold, "#5A1020", "#D4AF37", List.of(
			new SeedSpec("Kaveri Temple Gold Necklace", "Intricately sculpted 22K temple-work haram with Lakshmi motifs and antique finish.", "148500.00", "24.50", "22K BIS Hallmark", 6),
			new SeedSpec("Meenakari Peacock Jhumkas", "Classic bell-shaped gold jhumkas accented with ruby-red and emerald-green enamel.", "52400.00", "8.60", "22K BIS Hallmark", 12),
			new SeedSpec("Royal Kada Gold Bangles (Pair)", "Traditional screw-clasp kadas featuring fine floral filigree along the edges.", "112000.00", "18.20", "22K BIS Hallmark", 8),
			new SeedSpec("Nizam Bridal Choker Set", "Regal multi-strand gold choker paired with matching drop studs for wedding occasions.", "189000.00", "31.40", "22K BIS Hallmark", 4),
			new SeedSpec("Surya Signet Gold Ring", "Sleek everyday satin-finish band ring crafted in solid 22K yellow gold.", "29800.00", "4.80", "22K BIS Hallmark", 18),
			new SeedSpec("Lakshmi Coin Mangalsutra", "Traditional black-bead mangalsutra centered with a hallmarked gold pendant.", "67500.00", "10.90", "22K BIS Hallmark", 10),
			new SeedSpec("Apsara Delicate Gold Chain", "Lightweight Singapore-twist 22K gold chain ideal for daily and office wear.", "41200.00", "6.70", "22K BIS Hallmark", 15),
			new SeedSpec("Chandbali Heritage Maang Tikka", "Crescent gold maang tikka bordered with pearl clusters for festive attire.", "36900.00", "5.90", "22K BIS Hallmark", 9)
		));

		seedCategoryProducts(seedDir, silver, "#24303C", "#C0C7CE", List.of(
			new SeedSpec("Jaipur Oxidized Silver Choker", "Artisanal tribal-inspired collar necklace crafted in 925 sterling silver.", "6800.00", "42.00", "925 Sterling Silver", 16),
			new SeedSpec("Ghungroo Bridal Silver Payal", "Traditional twin-chain anklets finished with soft musical ghungroo bells.", "5400.00", "36.50", "925 Sterling Silver", 20),
			new SeedSpec("Lotus Filigree Silver Bangle", "Adjustable open cuff bangle featuring hand-engraved lotus petals.", "3950.00", "24.00", "925 Sterling Silver", 18),
			new SeedSpec("Aethel Minimalist Silver Ring", "Rhodium-plated sterling silver band with subtle hammered texture.", "1850.00", "6.40", "925 Sterling Silver", 25),
			new SeedSpec("Kundan Silver Chandbali Earrings", "Statement crescent earrings blending oxidized silver with mirror accents.", "4200.00", "19.80", "925 Sterling Silver", 14),
			new SeedSpec("Navratna Sterling Pendant", "Nine-gemstone auspicious pendant set in polished 925 sterling silver.", "3450.00", "11.20", "925 Sterling Silver", 11),
			new SeedSpec("Heritage Silver Curb Bracelet", "Classic bold link bracelet with secure box clasp for everyday styling.", "4600.00", "28.30", "925 Sterling Silver", 13),
			new SeedSpec("Temple Silver Toe Rings (Set of 4)", "Comfort-fit oxidized silver bichiya set with floral carved tops.", "1450.00", "9.60", "925 Sterling Silver", 30)
		));

		seedCategoryProducts(seedDir, diamond, "#1B1B2F", "#DCEEFF", List.of(
			new SeedSpec("Solitaire Halo Engagement Ring", "Brilliant round diamond centerpiece framed by micro-pave stones in 18K gold.", "94500.00", "4.10", "18K Gold / VVS1-EF", 7),
			new SeedSpec("Celeste Diamond Tennis Bracelet", "Continuous line of 42 calibrated natural diamonds set in 18K white gold.", "165000.00", "11.50", "18K White Gold / VVS1", 5),
			new SeedSpec("Aria Three-Stone Diamond Pendant", "Past-present-future vertical diamond drop on a fine 18K rose gold chain.", "48900.00", "3.20", "18K Rose Gold / VVS2", 10),
			new SeedSpec("Starlight Diamond Stud Earrings", "Classic four-prong solitaire ear studs certified for fire and symmetry.", "62000.00", "2.60", "18K Gold / VVS1-EF", 14),
			new SeedSpec("Aurora V-Shape Diamond Necklace", "Modern chevron collar studded with tapered baguette and round diamonds.", "215000.00", "16.40", "18K Gold / VVS1-EF", 3),
			new SeedSpec("Verona Eternity Stackable Band", "Full-circle shared-prong diamond band designed for stacking or anniversaries.", "54000.00", "2.90", "18K Rose Gold / VVS1", 12),
			new SeedSpec("Noor Diamond Drop Jhumkies", "Contemporary fusion earrings combining traditional drops with diamond clusters.", "118000.00", "7.80", "18K Gold / VS1-EF", 6),
			new SeedSpec("Iris Marquise Diamond Nose Pin", "Delicate floral-cut diamond nose stud with comfortable screw backing.", "19500.00", "0.95", "18K Gold / VVS1-EF", 22)
		));
	}

	private void seedCategoryProducts(
		Path seedDir,
		Category category,
		String bgHex,
		String accentHex,
		List<SeedSpec> specs
	) throws IOException {
		int index = 1;
		for (SeedSpec spec : specs) {
			Product product = Product.builder()
				.category(category)
				.name(spec.name())
				.description(spec.description())
				.price(new BigDecimal(spec.price()))
				.stock(spec.stock())
				.weightGrams(new BigDecimal(spec.weightGrams()))
				.purity(spec.purity())
				.active(true)
				.build();

			String prefix = category.getSlug() + "-" + index;
			List<String> views = List.of("Front Showcase", "Side Craftsmanship", "Hallmark & Detail");
			for (int v = 0; v < views.size(); v++) {
				String jpgName = prefix + "-view" + (v + 1) + ".jpg";
				String url;
				if (Files.exists(seedDir.resolve(jpgName))) {
					url = "/uploads/seed/" + jpgName;
				} else {
					String fileName = prefix + "-view" + (v + 1) + ".svg";
					url = createSvgPlaceholder(
						seedDir,
						fileName,
						spec.name(),
						category.getName() + " • " + views.get(v),
						bgHex,
						accentHex
					);
				}
				product.getImages().add(ProductImage.builder()
					.product(product)
					.imageUrl(url)
					.sortOrder(v)
					.build());
			}
			productRepository.save(product);
			index++;
		}
	}

	private String createSvgPlaceholder(
		Path seedDir,
		String fileName,
		String title,
		String subtitle,
		String bgHex,
		String accentHex
	) throws IOException {
		Path filePath = seedDir.resolve(fileName);
		if (!Files.exists(filePath)) {
			String safeTitle = escapeXml(title);
			String safeSubtitle = escapeXml(subtitle);
			String svg = """
				<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
				  <defs>
				    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
				      <stop offset="0%%" stop-color="%s"/>
				      <stop offset="100%%" stop-color="#1A0E12"/>
				    </linearGradient>
				  </defs>
				  <rect width="800" height="800" fill="url(#bg)"/>
				  <rect x="36" y="36" width="728" height="728" fill="none" stroke="%s" stroke-width="2" opacity="0.55"/>
				  <circle cx="400" cy="330" r="135" fill="none" stroke="%s" stroke-width="5"/>
				  <polygon points="400,215 445,270 400,325 355,270" fill="%s" opacity="0.9"/>
				  <text x="400" y="535" text-anchor="middle" font-family="Georgia, serif" font-size="28" fill="#FBF7F0">%s</text>
				  <text x="400" y="580" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="%s">%s</text>
				  <text x="400" y="715" text-anchor="middle" font-family="Georgia, serif" font-size="16" letter-spacing="6" fill="%s">AURUM FINE JEWELLERY</text>
				</svg>
				""".formatted(bgHex, accentHex, accentHex, accentHex, safeTitle, accentHex, safeSubtitle, accentHex);
			Files.writeString(filePath, svg, StandardCharsets.UTF_8);
		}
		return "/uploads/seed/" + fileName;
	}

	private String escapeXml(String value) {
		return value
			.replace("&", "&amp;")
			.replace("<", "&lt;")
			.replace(">", "&gt;")
			.replace("\"", "&quot;");
	}

	private record SeedSpec(
		String name,
		String description,
		String price,
		String weightGrams,
		String purity,
		int stock
	) {}
}

