package com.parcelbox.backend.service;

import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.ResourceNotFoundException;
import com.parcelbox.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class CmsService {

    private final CmsPageRepository cmsPageRepository;
    private final BlogPostRepository blogPostRepository;
    private final HeroBannerRepository heroBannerRepository;

    // ---- CMS Pages ----

    @Cacheable("cms-pages")
    public List<CmsPage> getAllPublishedPages() {
        return cmsPageRepository.findByIsPublishedTrueOrderByDisplayOrderAsc();
    }

    public CmsPage getPageBySlug(String slug) {
        return cmsPageRepository.findBySlugAndIsPublishedTrue(slug)
            .orElseThrow(() -> new ResourceNotFoundException("CmsPage", "slug", slug));
    }

    @Transactional
    @CacheEvict(value = "cms-pages", allEntries = true)
    public CmsPage savePage(CmsPage page) {
        return cmsPageRepository.save(page);
    }

    public Page<CmsPage> getAllPages(int page, int size) {
        return cmsPageRepository.findAll(PageRequest.of(page, size, Sort.by("displayOrder").ascending()));
    }

    @Transactional
    @CacheEvict(value = "cms-pages", allEntries = true)
    public void deletePage(Long id) {
        cmsPageRepository.deleteById(id);
    }

    // ---- Blog Posts ----

    public Page<BlogPost> getPublishedPosts(int page, int size, String category) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("publishedAt").descending());
        if (category != null && !category.isBlank()) {
            return blogPostRepository.findByCategoryAndIsPublishedTrue(category, pageable);
        }
        return blogPostRepository.findByIsPublishedTrue(pageable);
    }

    public BlogPost getPostBySlug(String slug) {
        BlogPost post = blogPostRepository.findBySlug(slug)
            .orElseThrow(() -> new ResourceNotFoundException("BlogPost", "slug", slug));
        post.setViewCount(post.getViewCount() + 1);
        blogPostRepository.save(post);
        return post;
    }

    @Transactional
    public BlogPost savePost(BlogPost post) {
        if (Boolean.TRUE.equals(post.getIsPublished()) && post.getPublishedAt() == null) {
            post.setPublishedAt(java.time.LocalDateTime.now());
        }
        return blogPostRepository.save(post);
    }

    public Page<BlogPost> getAllPosts(int page, int size) {
        return blogPostRepository.findAll(PageRequest.of(page, size, Sort.by("createdAt").descending()));
    }

    @Transactional
    public void deletePost(Long id) {
        blogPostRepository.deleteById(id);
    }

    // ---- Hero Banners ----

    @Cacheable("hero-banners")
    public List<HeroBanner> getActiveBanners() {
        return heroBannerRepository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }

    @Transactional
    @CacheEvict(value = "hero-banners", allEntries = true)
    public HeroBanner saveBanner(HeroBanner banner) {
        return heroBannerRepository.save(banner);
    }

    @Transactional
    @CacheEvict(value = "hero-banners", allEntries = true)
    public void deleteBanner(Long id) {
        heroBannerRepository.deleteById(id);
    }

    public List<HeroBanner> getAllBanners() {
        return heroBannerRepository.findAll(Sort.by("displayOrder").ascending());
    }
}
