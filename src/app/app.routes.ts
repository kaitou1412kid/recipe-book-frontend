import { Routes } from '@angular/router';
import { RecipeListComponent } from './features/recipes/pages/recipe-list/recipe-list.component';

export const routes: Routes = [
    {
        path: 'recipes',
        title: 'Recipe List',
        component: RecipeListComponent
    }
];
