package com.stayhe.api.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.util.StringUtils;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.DefaultCredentialsProvider;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3ClientBuilder;
import software.amazon.awssdk.services.s3.S3Configuration;

import java.net.URI;

/**
 * Configures AWS SDK v2 {@link S3Client} supporting IAM role credential chains in AWS
 * as well as static credentials and custom S3/MinIO/LocalStack endpoints for local development.
 */
@Configuration
@Profile("!local")
@RequiredArgsConstructor
public class S3Config {

    private final AppProperties appProperties;

    @Bean
    public S3Client s3Client() {
        AppProperties.S3 s3Props = appProperties.getStorage().getS3();
        String regionName = StringUtils.hasText(s3Props.getRegion()) ? s3Props.getRegion().trim() : "us-east-1";

        S3ClientBuilder builder = S3Client.builder()
                .region(Region.of(regionName));

        if (StringUtils.hasText(s3Props.getAccessKey()) && StringUtils.hasText(s3Props.getSecretKey())) {
            builder.credentialsProvider(StaticCredentialsProvider.create(
                    AwsBasicCredentials.create(s3Props.getAccessKey().trim(), s3Props.getSecretKey().trim())
            ));
        } else {
            builder.credentialsProvider(DefaultCredentialsProvider.create());
        }

        if (StringUtils.hasText(s3Props.getEndpoint())) {
            builder.endpointOverride(URI.create(s3Props.getEndpoint().trim()));
        }

        if (s3Props.isPathStyleAccess() || StringUtils.hasText(s3Props.getEndpoint())) {
            builder.serviceConfiguration(S3Configuration.builder()
                    .pathStyleAccessEnabled(true)
                    .build());
        }

        return builder.build();
    }
}
