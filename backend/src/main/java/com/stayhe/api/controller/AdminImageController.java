package com.stayhe.api.controller;

import com.stayhe.api.dto.ImageUploadResponse;
import com.stayhe.api.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Admin endpoints for uploading and deleting AWS S3-backed media assets.
 */
@RestController
@RequestMapping("/api/admin/images")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminImageController {

    private final StorageService storageService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImageUploadResponse> uploadImage(
            @RequestPart("file") MultipartFile file,
            @RequestParam(value = "prefix", defaultValue = "uploads") String prefix) {
        return ResponseEntity.status(HttpStatus.CREATED).body(storageService.storeImage(file, prefix));
    }

    @DeleteMapping("/{*key}")
    public ResponseEntity<Void> deleteImageByPath(@PathVariable String key) {
        String normalizedKey = key.startsWith("/") ? key.substring(1) : key;
        storageService.deleteImageByUrlOrKey(normalizedKey);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteImageByTarget(@RequestParam("target") String target) {
        storageService.deleteImageByUrlOrKey(target);
        return ResponseEntity.noContent().build();
    }
}
