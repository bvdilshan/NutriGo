package com.stayhe.api.service.impl;

import com.stayhe.api.config.AppProperties;
import com.stayhe.api.dto.ImageUploadResponse;
import com.stayhe.api.exception.BadRequestException;
import com.stayhe.api.exception.StorageException;
import com.stayhe.api.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Local filesystem fallback {@link StorageService} active only under the {@code local} profile
 * when AWS S3 or MinIO is not running.
 */
@Service
@Profile("local")
@RequiredArgsConstructor
public class LocalFallbackStorageServiceImpl implements StorageService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"
    );

    private static final Map<String, String> CONTENT_TYPE_EXTENSIONS = Map.of(
            "image/jpeg", "jpg",
            "image/jpg", "jpg",
            "image/png", "png",
            "image/webp", "webp",
            "image/gif", "gif"
    );

    private static final Path ROOT_DIR = Path.of("uploads").toAbsolutePath().normalize();

    private final AppProperties appProperties;

    @Override
    public ImageUploadResponse storeImage(MultipartFile file, String prefix) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Image file must not be empty");
        }
        long maxBytes = appProperties.getStorage().getMaxImageBytes();
        if (file.getSize() > maxBytes) {
            throw new BadRequestException("Image size exceeds the maximum allowed limit of " + maxBytes + " bytes");
        }
        String contentType = file.getContentType() != null
                ? file.getContentType().trim().toLowerCase(Locale.ROOT)
                : "";
        if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new BadRequestException("Unsupported image type. Allowed types: JPEG, PNG, WEBP, GIF");
        }

        String safePrefix = StringUtils.hasText(prefix)
                ? prefix.trim().toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9_-]", "")
                : "uploads";
        String ext = CONTENT_TYPE_EXTENSIONS.getOrDefault(contentType, "bin");
        String key = safePrefix + "/" + UUID.randomUUID() + "." + ext;
        Path target = ROOT_DIR.resolve(key).normalize();
        if (!target.startsWith(ROOT_DIR)) {
            throw new BadRequestException("Invalid upload path");
        }

        try {
            Files.createDirectories(target.getParent());
            Files.write(target, file.getBytes());
        } catch (IOException ex) {
            throw new StorageException("Failed to write local image file", ex);
        }

        String originalFilename = StringUtils.hasText(file.getOriginalFilename())
                ? StringUtils.cleanPath(file.getOriginalFilename())
                : key;

        return new ImageUploadResponse(
                key,
                originalFilename,
                contentType,
                file.getSize(),
                "/uploads/" + key,
                Instant.now()
        );
    }

    @Override
    public void deleteImageByUrlOrKey(String imageUrlOrKey) {
        if (!StringUtils.hasText(imageUrlOrKey)) {
            return;
        }
        String cleaned = imageUrlOrKey.trim();
        if (cleaned.startsWith("/uploads/")) {
            cleaned = cleaned.substring("/uploads/".length());
        } else if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
            return;
        }

        Path target = ROOT_DIR.resolve(cleaned).normalize();
        if (target.startsWith(ROOT_DIR)) {
            try {
                Files.deleteIfExists(target);
            } catch (IOException ignored) {
            }
        }
    }
}
