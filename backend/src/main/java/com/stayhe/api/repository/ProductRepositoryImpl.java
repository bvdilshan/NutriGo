package com.stayhe.api.repository;

import com.stayhe.api.model.Product;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Order;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * JPA Criteria API implementation of {@link ProductRepositoryCustom}.
 */
@Repository
public class ProductRepositoryImpl implements ProductRepositoryCustom {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public Page<Product> findFiltered(
            String search,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Double minRating,
            String tag,
            Boolean featured,
            Boolean inStock,
            Pageable pageable) {

        CriteriaBuilder cb = entityManager.getCriteriaBuilder();

        CriteriaQuery<Product> dataQuery = cb.createQuery(Product.class);
        Root<Product> root = dataQuery.from(Product.class);
        List<Predicate> predicates = buildFilterPredicates(
                cb, dataQuery, root, search, categoryId, minPrice, maxPrice, minRating, tag, featured, inStock
        );
        if (!predicates.isEmpty()) {
            dataQuery.where(predicates.toArray(Predicate[]::new));
        }

        List<Order> orders = toJpaOrders(cb, root, pageable.getSort());
        if (!orders.isEmpty()) {
            dataQuery.orderBy(orders);
        }

        TypedQuery<Product> typedQuery = entityManager.createQuery(dataQuery);
        typedQuery.setFirstResult((int) pageable.getOffset());
        typedQuery.setMaxResults(pageable.getPageSize());
        List<Product> content = typedQuery.getResultList();

        CriteriaQuery<Long> countQuery = cb.createQuery(Long.class);
        Root<Product> countRoot = countQuery.from(Product.class);
        List<Predicate> countPredicates = buildFilterPredicates(
                cb, countQuery, countRoot, search, categoryId, minPrice, maxPrice, minRating, tag, featured, inStock
        );
        countQuery.select(cb.count(countRoot));
        if (!countPredicates.isEmpty()) {
            countQuery.where(countPredicates.toArray(Predicate[]::new));
        }

        return PageableExecutionUtils.getPage(
                content,
                pageable,
                () -> entityManager.createQuery(countQuery).getSingleResult()
        );
    }

    @Override
    public List<Product> findRelatedProducts(Long productId, Long categoryId, List<String> tags, int limit) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<Product> query = cb.createQuery(Product.class);
        Root<Product> root = query.from(Product.class);

        List<Predicate> predicates = new ArrayList<>();
        predicates.add(cb.notEqual(root.get("id"), productId));

        List<Predicate> matchBranches = new ArrayList<>();
        if (categoryId != null) {
            matchBranches.add(cb.equal(root.get("category").get("id"), categoryId));
        }
        if (tags != null && !tags.isEmpty()) {
            List<String> loweredTags = tags.stream()
                    .map(t -> t.toLowerCase(Locale.ROOT))
                    .toList();
            Subquery<Long> tagSubquery = query.subquery(Long.class);
            Root<Product> subRoot = tagSubquery.from(Product.class);
            Join<Product, String> tagJoin = subRoot.join("tags");
            tagSubquery.select(subRoot.get("id"))
                    .where(
                            cb.equal(subRoot.get("id"), root.get("id")),
                            cb.lower(tagJoin).in(loweredTags)
                    );
            matchBranches.add(cb.exists(tagSubquery));
        }

        if (!matchBranches.isEmpty()) {
            predicates.add(cb.or(matchBranches.toArray(Predicate[]::new)));
        }

        query.where(predicates.toArray(Predicate[]::new));
        query.orderBy(
                cb.desc(root.get("featured")),
                cb.desc(root.get("rating")),
                cb.desc(root.get("createdAt"))
        );

        return entityManager.createQuery(query)
                .setMaxResults(limit)
                .getResultList();
    }

    private List<Predicate> buildFilterPredicates(
            CriteriaBuilder cb,
            CriteriaQuery<?> query,
            Root<Product> root,
            String search,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Double minRating,
            String tag,
            Boolean featured,
            Boolean inStock) {

        List<Predicate> predicates = new ArrayList<>();

        if (search != null && !search.isBlank()) {
            String likePattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";

            Subquery<Long> tagSearchSubquery = query.subquery(Long.class);
            Root<Product> subRoot = tagSearchSubquery.from(Product.class);
            Join<Product, String> tagJoin = subRoot.join("tags");
            tagSearchSubquery.select(subRoot.get("id"))
                    .where(
                            cb.equal(subRoot.get("id"), root.get("id")),
                            cb.like(cb.lower(tagJoin), likePattern)
                    );

            predicates.add(cb.or(
                    cb.like(cb.lower(root.get("title")), likePattern),
                    cb.like(cb.lower(root.get("description")), likePattern),
                    cb.like(cb.lower(cb.coalesce(root.get("sku"), "")), likePattern),
                    cb.exists(tagSearchSubquery)
            ));
        }

        if (categoryId != null) {
            predicates.add(cb.equal(root.get("category").get("id"), categoryId));
        }

        if (minPrice != null) {
            predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
        }

        if (maxPrice != null) {
            predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
        }

        if (minRating != null) {
            predicates.add(cb.greaterThanOrEqualTo(root.get("rating"), minRating));
        }

        if (tag != null && !tag.isBlank()) {
            String normalizedTag = tag.trim().toLowerCase(Locale.ROOT);
            Subquery<Long> tagSubquery = query.subquery(Long.class);
            Root<Product> subRoot = tagSubquery.from(Product.class);
            Join<Product, String> tagJoin = subRoot.join("tags");
            tagSubquery.select(subRoot.get("id"))
                    .where(
                            cb.equal(subRoot.get("id"), root.get("id")),
                            cb.equal(cb.lower(tagJoin), normalizedTag)
                    );
            predicates.add(cb.exists(tagSubquery));
        }

        if (featured != null) {
            predicates.add(cb.equal(root.get("featured"), featured));
        }

        if (inStock != null) {
            predicates.add(cb.equal(root.get("inStock"), inStock));
        }

        return predicates;
    }

    private List<Order> toJpaOrders(CriteriaBuilder cb, Root<Product> root, Sort sort) {
        List<Order> orders = new ArrayList<>();
        if (sort == null || sort.isUnsorted()) {
            orders.add(cb.desc(root.get("createdAt")));
            return orders;
        }
        for (Sort.Order sortOrder : sort) {
            String property = sortOrder.getProperty();
            orders.add(sortOrder.isAscending()
                    ? cb.asc(root.get(property))
                    : cb.desc(root.get(property)));
        }
        return orders;
    }
}
