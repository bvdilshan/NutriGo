package com.stayhe.api.service;

import com.stayhe.api.dto.ImageUploadResponse;
import org.springframework.web.multipart.MultipartFile;

/**
 * Abstraction for storing and deleting uploaded media assets.
 * Decouples domain services from the underlying storage provider (AWS S3 by default).
 */
public interface StorageService {

    ImageUploadResponse storeImage(MultipartFile file, String prefix);

    default ImageUploadResponse storeImage(MultipartFile file) {
        return storeImage(file, "uploads");
    }

    void deleteImageByUrlOrKey(String imageUrlOrKey);
}
