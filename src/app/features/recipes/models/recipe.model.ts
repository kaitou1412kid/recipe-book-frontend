export interface RecipeResponse {
    id: number;
    title: string;
    description: string;
    instructions: string;
    prepTimeMins: number;
    cookTimeMins: number;
    servings: number;
    imageUrl: string;
    ingredients: IngredientResponse[];
    tags: string[];
    createdAt: string;
}

interface IngredientResponse {
    id: number;
    name: string;
    quantity: number;
    unit: string;
} 