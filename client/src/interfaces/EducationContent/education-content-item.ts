export interface Category {
    id: string;
    title: string;
}

export interface CategoryEducationalContent {
    id: string;
    categoryId: string;
    educationalContentId: string;
    category: Category;
}

export interface EducationalContentItem {
    id: string;
    title: string;
    imageUrl?: string | null;
    description: string;
    content: string;
    userId: string;
    createdAt: string;
    updatedAt: string;
    categoryEducationalContents?: CategoryEducationalContent[];
}
