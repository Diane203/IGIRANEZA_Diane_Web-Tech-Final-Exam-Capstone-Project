package com.hopehaven.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/uploads")
public class FileUploadController {

    private static final Path UPLOAD_DIR = Paths.get("uploads");
    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    @PostMapping("/photo")
    public ResponseEntity<Map<String, String>> uploadPhoto(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty() || !ALLOWED_TYPES.contains(file.getContentType())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Upload a non-empty JPEG, PNG, or WebP image."));
        }

        String originalName = file.getOriginalFilename();
        String extension = originalName == null ? "" : originalName.substring(originalName.lastIndexOf('.') + 1)
                .toLowerCase(Locale.ROOT);
        if (!Set.of("jpg", "jpeg", "png", "webp").contains(extension)) {
            return ResponseEntity.badRequest().body(Map.of("error", "The image file extension is not supported."));
        }

        try {
            if (!isSupportedImage(file)) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "The file content is not a JPEG, PNG, or WebP image."));
            }
        } catch (IOException exception) {
            return ResponseEntity.badRequest().body(Map.of("error", "The uploaded image could not be read."));
        }

        String fileName = UUID.randomUUID() + "." + extension;
        try (InputStream content = file.getInputStream()) {
            Files.createDirectories(UPLOAD_DIR);
            Path destination = UPLOAD_DIR.resolve(fileName).normalize();
            Files.copy(content, destination, StandardCopyOption.REPLACE_EXISTING);
            return ResponseEntity.ok(Map.of("url", "/uploads/" + fileName));
        } catch (IOException exception) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Could not save the uploaded image."));
        }
    }

    /** The browser-supplied type and extension can be faked, so check the leading bytes as well. */
    private static boolean isSupportedImage(MultipartFile file) throws IOException {
        byte[] head;
        try (InputStream content = file.getInputStream()) {
            head = content.readNBytes(12);
        }
        String text = new String(head, StandardCharsets.ISO_8859_1);
        return text.startsWith("\u00FF\u00D8\u00FF")
                || text.startsWith("\u0089PNG")
                || (text.startsWith("RIFF") && text.startsWith("WEBP", 8));
    }
}
