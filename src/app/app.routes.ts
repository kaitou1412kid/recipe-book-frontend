import { Routes } from '@angular/router';
import { RecipeListComponent } from './features/recipes/pages/recipe-list/recipe-list.component';
import { RecipeDetailComponent } from './features/recipes/pages/recipe-detail/recipe-detail.component';
import { RecipeCreateComponent } from './features/recipes/pages/recipe-create/recipe-create.component';

export const routes: Routes = [
    {
        path: 'recipes',
        title: 'Recipe List',
        component: RecipeListComponent
    },
    {
        path: 'recipes/create',
        title: 'Recipe Create',
        component: RecipeCreateComponent
    },
    {
        path: 'recipes/:id',
        title: 'Recipe Detail',
        component: RecipeDetailComponent
    }
];
