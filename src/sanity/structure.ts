import type { StructureResolver } from "sanity/structure";

import { sanityApiVersion } from "./env";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Blog")
    .items([
      S.documentTypeListItem("country")
        .title("Countries")
        .child(
          S.documentTypeList("country")
            .title("Countries")
            .child((countryId) =>
              S.list()
                .title("Country")
                .items([
                  S.listItem()
                    .title("Country details")
                    .id("country-details")
                    .child(
                      S.document()
                        .schemaType("country")
                        .documentId(countryId),
                    ),
                  S.listItem()
                    .title("Categories")
                    .id("categories")
                    .child(
                      S.documentList()
                        .id("country-categories")
                        .title("Categories")
                        .schemaType("category")
                        .apiVersion(sanityApiVersion)
                        .filter(
                          '_type == "category" && country._ref == $countryId',
                        )
                        .params({ countryId })
                        .initialValueTemplates([
                          S.initialValueTemplateItem("category-by-country", {
                            countryId,
                          }),
                        ])
                        .child((categoryId) =>
                          S.documentList()
                            .id("category-blogs")
                            .title("Blogs")
                            .schemaType("blog")
                            .apiVersion(sanityApiVersion)
                            .filter(
                              '_type == "blog" && category._ref == $categoryId',
                            )
                            .params({ categoryId })
                            .initialValueTemplates([
                              S.initialValueTemplateItem("blog-by-category", {
                                countryId,
                                categoryId,
                              }),
                            ]),
                        ),
                    ),
                ]),
            ),
        ),
      S.documentTypeListItem("category")
        .title("Categories")
        .child(
          S.documentTypeList("category")
            .title("Categories")
            .apiVersion(sanityApiVersion)
            .child((categoryId) =>
              S.documentList()
                .id("category-posts")
                .title("Blogs")
                .schemaType("blog")
                .apiVersion(sanityApiVersion)
                .filter('_type == "blog" && category._ref == $categoryId')
                .params({ categoryId }),
            ),
        ),
      S.documentTypeListItem("author").title("Authors"),
      S.documentTypeListItem("blog").title("Posts"),
    ]);
