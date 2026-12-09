package com.stayhe.api.service.impl;

import com.stayhe.api.config.AppProperties;
import com.stayhe.api.dto.ImageUploadResponse;
import com.stayhe.api.exception.BadRequestException;
import com.stayhe.api.exception.StorageException;
import com.stayhe.api.service.StorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.net.URI;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * AWS S3-backed {@link StorageService} implementation supporting S3, CloudFront,
 * and S3-compatible local endpoints (MinIO / LocalStack).
 */
@Slf4j
@Service
@Profile("!local")
@RequiredArgsConstructor
public class S3StorageServiceImpl implements StorageService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
            "image/gif"
    );

    private static final Map<String, String> CONTENT_TYPE_EXTENSIONS = Map.of(
            "image/jpeg", "jpg",
            "image/jpg", "jpg",
            "image/png", "png",
            "image/webp", "webp",
            "image/gif", "gif"
    );

    private final S3Client s3Client;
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

        AppProperties.S3 s3Props = appProperties.getStorage().getS3();
        String bucket = requireBucket(s3Props);

        String normalizedPrefix = sanitizePrefix(prefix);
        String ext = CONTENT_TYPE_EXTENSIONS.getOrDefault(contentType, "bin");
        String objectKey = normalizedPrefix + "/" + UUID.randomUUID() + "." + ext;
        String originalFilename = StringUtils.hasText(file.getOriginalFilename())
                ? StringUtils.cleanPath(file.getOriginalFilename())
                : objectKey;

        try {
            PutObjectRequest putRequest = PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(objectKey)
                    .contentType(contentType)
                    .contentLength(file.getSize())
                    .build();

            s3Client.putObject(putRequest, RequestBody.fromBytes(file.getBytes()));
        } catch (IOException ex) {
            throw new StorageException("Failed to read uploaded image bytes", ex);
        } catch (Exception ex) {
            throw new StorageException("Failed to upload image to AWS S3", ex);
        }

        String publicUrl = buildPublicUrl(s3Props, bucket, objectKey);
        return new ImageUploadResponse(
                objectKey,
                originalFilename,
                contentType,
                file.getSize(),
                publicUrl,
                Instant.now()
        );
    }

    @Override
    public void deleteImageByUrlOrKey(String imageUrlOrKey) {
        if (!StringUtils.hasText(imageUrlOrKey)) {
            return;
        }
        AppProperties.S3 s3Props = appProperties.getStorage().getS3();
        if (!StringUtils.hasText(s3Props.getBucket())) {
            return;
        }

        String key = extractObjectKey(imageUrlOrKey.trim(), s3Props);
        if (!StringUtils.hasText(key)) {
            return;
        }

        try {
            DeleteObjectRequest deleteRequest = DeleteObjectRequest.builder()
                    .bucket(s3Props.getBucket().trim())
                    .key(key)
                    .build();
            s3Client.deleteObject(deleteRequest);
        } catch (Exception ex) {
            log.warn("Failed to delete S3 object {}: {}", key, ex.getMessage());
        }
    }

    String extractObjectKey(String urlOrKey, AppProperties.S3 s3Props) {
        if (!urlOrKey.startsWith("http://") && !urlOrKey.startsWith("https://")) {
            return urlOrKey.replaceFirst("^/+", "");
        }

        String publicBase = trimTrailingSlash(s3Props.getPublicBaseUrl());
        if (StringUtils.hasText(publicBase) && urlOrKey.startsWith(publicBase + "/")) {
            return urlOrKey.substring(publicBase.length() + 1);
        }

        String bucket = s3Props.getBucket().trim();
        try {
            URI uri = URI.create(urlOrKey);
            String host = uri.getHost() != null ? uri.getHost().toLowerCase(Locale.ROOT) : "";
            String path = uri.getPath() != null ? uri.getPath().replaceFirst("^/+", "") : "";

            if (host.startsWith(bucket.toLowerCase(Locale.ROOT) + ".s3")) {
                return path;
            }
            if (path.startsWith(bucket + "/")) {
                return path.substring(bucket.length() + 1);
            }
        } catch (IllegalArgumentException ignored) {
            return null;
        }
        return null;
    }

    private String buildPublicUrl(AppProperties.S3 s3Props, String bucket, String objectKey) {
        String publicBase = trimTrailingSlash(s3Props.getPublicBaseUrl());
        if (StringUtils.hasText(publicBase)) {
            return publicBase + "/" + objectKey;
        }

        String endpoint = trimTrailingSlash(s3Props.getEndpoint());
        if (StringUtils.hasText(endpoint)) {
            return endpoint + "/" + bucket + "/" + objectKey;
        }

        String region = StringUtils.hasText(s3Props.getRegion()) ? s3Props.getRegion().trim() : "us-east-1";
        return String.format("https://%s.s3.%s.amazonaws.com/%s", bucket, region, objectKey);
    }

    private String requireBucket(AppProperties.S3 s3Props) {
        if (!StringUtils.hasText(s3Props.getBucket())) {
            throw new StorageException("AWS_S3_BUCKET is not configured", null);
        }
        return s3Props.getBucket().trim();
    }

    private String sanitizePrefix(String prefix) {
        if (!StringUtils.hasText(prefix)) {
            return "uploads";
        }
        String cleaned = prefix.trim().toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9/_-]", "");
        cleaned = cleaned.replaceAll("^/+|/+$", "");
        return cleaned.isEmpty() ? "uploads" : cleaned;
    }

    private String trimTrailingSlash(String value) {
        if (!StringUtils.hasText(value)) {
            return "";
        }
        return value.trim().replaceAll("/+$", "");
    }
}
