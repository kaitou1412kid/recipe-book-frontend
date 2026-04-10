import { Routes } from '@angular/router';
import { RecipeListComponent } from './features/recipes/pages/recipe-list/recipe-list.component';
import { RecipeDetailComponent } from './features/recipes/pages/recipe-detail/recipe-detail.component';

export const routes: Routes = [
    {
        path: 'recipes',
        title: 'Recipe List',
        component: RecipeListComponent
    },
    {
        path: 'recipes/:id',
        title: 'Recipe Detail',
        component: RecipeDetailComponent
    }
];
