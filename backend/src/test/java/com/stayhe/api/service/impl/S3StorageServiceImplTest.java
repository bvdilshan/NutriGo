package com.stayhe.api.service.impl;

import com.stayhe.api.config.AppProperties;
import com.stayhe.api.dto.ImageUploadResponse;
import com.stayhe.api.exception.BadRequestException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectResponse;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class S3StorageServiceImplTest {

    @Mock
    private S3Client s3Client;

    private AppProperties appProperties;
    private S3StorageServiceImpl storageService;

    @BeforeEach
    void setUp() {
        appProperties = new AppProperties();
        appProperties.getStorage().setMaxImageBytes(1024 * 1024);
        appProperties.getStorage().getS3().setBucket("stayhe-media");
        appProperties.getStorage().getS3().setRegion("us-east-1");
        appProperties.getStorage().getS3().setPublicBaseUrl("https://cdn.stayhe.com");
        storageService = new S3StorageServiceImpl(s3Client, appProperties);
    }

    @Test
    void storeImage_uploadsToS3UnderPrefixAndReturnsPublicUrl() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "salad.png", "image/png", new byte[]{1, 2, 3, 4});

        when(s3Client.putObject(any(PutObjectRequest.class), any(RequestBody.class)))
                .thenReturn(PutObjectResponse.builder().build());

        ImageUploadResponse response = storageService.storeImage(file, "products");

        assertThat(response.id()).startsWith("products/").endsWith(".png");
        assertThat(response.url()).startsWith("https://cdn.stayhe.com/products/").endsWith(".png");
        assertThat(response.contentType()).isEqualTo("image/png");
        assertThat(response.size()).isEqualTo(4);

        ArgumentCaptor<PutObjectRequest> captor = ArgumentCaptor.forClass(PutObjectRequest.class);
        verify(s3Client).putObject(captor.capture(), any(RequestBody.class));
        assertThat(captor.getValue().bucket()).isEqualTo("stayhe-media");
        assertThat(captor.getValue().key()).startsWith("products/");
        assertThat(captor.getValue().contentType()).isEqualTo("image/png");
    }

    @Test
    void storeImage_rejectsUnsupportedMimeType() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "script.svg", "image/svg+xml", "<svg/>".getBytes());

        assertThatThrownBy(() -> storageService.storeImage(file, "uploads"))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Unsupported image type");
    }

    @Test
    void storeImage_rejectsEmptyFile() {
        MockMultipartFile empty = new MockMultipartFile("file", "empty.png", "image/png", new byte[0]);

        assertThatThrownBy(() -> storageService.storeImage(empty, "uploads"))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void deleteImageByUrlOrKey_deletesMatchingS3ObjectAndIgnoresUnrelatedUrls() {
        storageService.deleteImageByUrlOrKey("https://cdn.stayhe.com/products/meal-1.png");

        ArgumentCaptor<DeleteObjectRequest> captor = ArgumentCaptor.forClass(DeleteObjectRequest.class);
        verify(s3Client).deleteObject(captor.capture());
        assertThat(captor.getValue().bucket()).isEqualTo("stayhe-media");
        assertThat(captor.getValue().key()).isEqualTo("products/meal-1.png");

        storageService.deleteImageByUrlOrKey("https://images.unsplash.com/photo-123");
        verify(s3Client).deleteObject(any(DeleteObjectRequest.class));

        storageService.deleteImageByUrlOrKey("avatars/user-9.jpg");
        verify(s3Client, org.mockito.Mockito.times(2)).deleteObject(any(DeleteObjectRequest.class));
    }

    @Test
    void deleteImageByUrlOrKey_ignoresBlankInput() {
        storageService.deleteImageByUrlOrKey("   ");
        verify(s3Client, never()).deleteObject(any(DeleteObjectRequest.class));
    }
}
