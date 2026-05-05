import { Component, OnDestroy, OnInit } from '@angular/core';
import { RecipeResponse } from '../../models/recipe.model';
import { RecipeService } from '../../services/recipe.service';
import { Subject, takeUntil } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-recipe-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recipe-detail.component.html',
  styleUrl: './recipe-detail.component.css'
})
export class RecipeDetailComponent implements OnInit, OnDestroy{

  recipe!: RecipeResponse;
  steps: string[] = [];
  totalTimeMins: number = 0;
  loading: boolean = true;
  error: string | null = null;
  id!: number;

  private destroy$ = new Subject<void>();

  constructor(private recipeService: RecipeService,
    private route: ActivatedRoute,
    private router: Router
  ){}

  ngOnInit(): void {
      this.route.paramMap.pipe(takeUntil(this.destroy$))
        .subscribe(params => {
          this.id = Number(params.get("id"));
          if(this.id){
            this.loadRecipeDetail(this.id);
          }else {
            this.error = 'Invalid recipe ID.';
            this.loading = false;
          }
        });
  }

  loadRecipeDetail(id: number){
    this.recipeService.getRecipeById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.recipe = data;
          this.totalTimeMins = data.prepTimeMins + data.cookTimeMins;
          this.steps = data.instructions
            .split('\n')
            .map(s => s.replace(/^\d+\.\s*/, '').trim())
            .filter(s => s.length > 0);
          this.loading = false;
        },
        error: (err) => {
          this.error = err.status === 404 
            ? 'Recipe not found.'
            : 'Something went wrong. Please try again.';
          this.loading = false;
        }
      });
  }

  formatDate(dateStr: string){
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  goToEdit(): void {
    this.router.navigate(['/recipes', this.recipe!.id, 'edit']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
