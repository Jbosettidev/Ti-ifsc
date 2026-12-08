package com.example.demo.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import java.net.URI;

@Configuration //config pra poder colocar imagem no banco,, todo colocar isso num controller ainda
public class S3Config {

    // Use @Value para ler do application.properties
    @org.springframework.beans.factory.annotation.Value("${supabase.storage.endpoint}")
    private String endpoint;

    @org.springframework.beans.factory.annotation.Value("${supabase.storage.region}")
    private String region;

    @org.springframework.beans.factory.annotation.Value("${supabase.storage.access-key}")
    private String accessKey;

    @org.springframework.beans.factory.annotation.Value("${supabase.storage.secret-key}")
    private String secretKey;

    @Bean
    public S3Client s3Client() {
        return S3Client.builder()
                .endpointOverride(URI.create(endpoint))
                .region(Region.of(region))
                .credentialsProvider(StaticCredentialsProvider.create(
                        AwsBasicCredentials.create(accessKey, secretKey)))
                .forcePathStyle(true) // Supabase requer isso
                .build();
    }
}