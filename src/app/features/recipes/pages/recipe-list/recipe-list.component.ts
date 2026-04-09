import { Component, OnInit } from '@angular/core';
import { RecipeResponse } from '../../models/recipe.model';
import { RecipeService } from '../../services/recipe.service';
import { RecipeCardComponent } from "../../components/recipe-card/recipe-card.component";
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-recipe-list',
  standalone: true,
  imports: [RecipeCardComponent, CommonModule],
  templateUrl: './recipe-list.component.html',
  styleUrl: './recipe-list.component.css'
})
export class RecipeListComponent implements OnInit{

  recipeList: RecipeResponse[] = [];

  constructor(private recipeService: RecipeService){}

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

}
