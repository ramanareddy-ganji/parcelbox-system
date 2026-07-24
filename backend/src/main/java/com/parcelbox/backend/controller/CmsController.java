package com.parcelbox.backend.controller;

import com.parcelbox.backend.dto.response.ApiResponse;
import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.service.CmsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/public/cms")
@RequiredArgsConstructor
@Tag(name = "CMS", description = "Public CMS content endpoints")
public class CmsController {

    private final CmsService cmsService;

    @GetMapping("/pages")
    @Operation(summary = "Get all published pages")
    public ApiResponse<List<CmsPage>> pages() {
        return ApiResponse.ok(cmsService.getAllPublishedPages());
    }

    @GetMapping("/pages/{slug}")
    @Operation(summary = "Get page by slug")
    public ApiResponse<CmsPage> page(@PathVariable String slug) {
        return ApiResponse.ok(cmsService.getPageBySlug(slug));
    }

    @GetMapping("/blog")
    @Operation(summary = "Get published blog posts")
    public ApiResponse<Page<BlogPost>> blog(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String category) {
        return ApiResponse.ok(cmsService.getPublishedPosts(page, size, category));
    }

    @GetMapping("/blog/{slug}")
    @Operation(summary = "Get blog post by slug")
    public ApiResponse<BlogPost> post(@PathVariable String slug) {
        return ApiResponse.ok(cmsService.getPostBySlug(slug));
    }

    @GetMapping("/banners")
    @Operation(summary = "Get active hero banners")
    public ApiResponse<List<HeroBanner>> banners() {
        return ApiResponse.ok(cmsService.getActiveBanners());
    }
}
