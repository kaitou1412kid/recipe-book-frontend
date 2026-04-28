import { Component, OnInit } from '@angular/core';
import { RecipeResponse } from '../../models/recipe.model';
import { RecipeService } from '../../services/recipe.service';
import { RecipeCardComponent } from "../../components/recipe-card/recipe-card.component";
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-recipe-list',
  standalone: true,
  imports: [RecipeCardComponent, CommonModule],
  templateUrl: './recipe-list.component.html',
  styleUrl: './recipe-list.component.css'
})
export class RecipeListComponent implements OnInit{

  recipeList: RecipeResponse[] = [];

  constructor(private recipeService: RecipeService, private router: Router){}

  ngOnInit(): void {
      this.getAllRecipe();
  }

  getAllRecipe(){
    this.recipeService.getAllRecipe().subscribe({
      next: (data) => {
        this.recipeList = data;
      },
      error: (err) => {
        console.error('Error fetching recipes', err);
      }
    });
  }

  goToDetail(id: number){
    this.router.navigate(['/recipes',id]);
  }

  goToCreate(){
    this.router.navigate(['recipes/create']);
  }
}
