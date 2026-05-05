import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { of, Subject, switchMap, takeUntil } from 'rxjs';
import { RecipeService } from '../../services/recipe.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RecipeRequest, RecipeResponse } from '../../models/recipe.model';

type SubmitStep = 'idle' | 'updating' | 'uploading' | 'done' | 'error';

@Component({
  selector: 'app-recipe-update',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './recipe-update.component.html',
  styleUrl: './recipe-update.component.css'
})
export class RecipeUpdateComponent implements OnInit, OnDestroy{

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  form!: FormGroup;
  tagInput: string = '';
  recipeId!: number;

  // Load state
  loading: boolean = true;
  loadError: string | null = null;

  // Image state
  existingImageUrl: string | null = null;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  imageError: string | null = null;
  imageReplaced: boolean = false;
  readonly maxFileSizeMD = 5;
  readonly acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'];

  // Submit state
  step: SubmitStep = 'idle';
  submitError: string | null = null;

  readonly units = ['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'oz', 'lb', 'piece', 'pinch'];

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private recipeService: RecipeService,
    private route: ActivatedRoute,
    public router: Router
  ){}

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const id = Number(params.get('id'));
        if (id) {
          this.recipeId = id;
          this.loadRecipe(id);
        } else {
          this.loadError = 'Invalid recipe ID.';
          this.loading = false;
        }
      });
  }

  // ── Load ──────────────────────────────────────────────────────
  loadRecipe(id: number): void {
    this.loading = true;
    this.loadError = null;

    this.recipeService.getRecipeById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (recipe) => {
          this.existingImageUrl = recipe.imageUrl || null;
          this.buildForm(recipe);
          this.loading = false;
        },
        error: (err) => {
          this.loadError = err.status === 404
            ? 'Recipe not found.'
            : 'Failed to load recipe. Please try again.';
          this.loading = false;
        }
      });
  }

  buildForm(recipe: RecipeResponse): void {
    this.form = this.fb.group({
      title:        [recipe.title,        [Validators.required, Validators.minLength(3)]],
      description:  [recipe.description,  [Validators.required, Validators.minLength(10)]],
      instructions: [recipe.instructions, [Validators.required, Validators.minLength(20)]],
      prepTimeMins: [recipe.prepTimeMins, [Validators.required, Validators.min(1)]],
      cookTimeMins: [recipe.cookTimeMins, [Validators.required, Validators.min(1)]],
      servings:     [recipe.servings,     [Validators.required, Validators.min(1)]],
      ingredients:  this.fb.array(
        recipe.ingredients.map(ing => this.fb.group({
          name:     [ing.name,     Validators.required],
          quantity: [ing.quantity, [Validators.required, Validators.min(0.01)]],
          unit:     [ing.unit,     Validators.required]
        }))
      ),
      tags: this.fb.control<string[]>([...recipe.tags])
    });
  }

  // ── Ingredients ───────────────────────────────────────────────
  get ingredients(): FormArray {
    return this.form.get('ingredients') as FormArray;
  }

  newIngredient(): FormGroup {
    return this.fb.group({
      name:     ['', Validators.required],
      quantity: [null, [Validators.required, Validators.min(0.01)]],
      unit:     ['', Validators.required]
    });
  }

  addIngredient(): void {
    this.ingredients.push(this.newIngredient());
  }

  removeIngredient(index: number): void {
    if (this.ingredients.length > 1) this.ingredients.removeAt(index);
  }

  ingredientControl(index: number, field: string): AbstractControl {
    return this.ingredients.at(index).get(field)!;
  }

  // ── Tags ──────────────────────────────────────────────────────
  get tags(): string[] {
    return this.form.get('tags')!.value as string[];
  }

  onTagKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      this.addTag();
    }
  }

  addTag(): void {
    const value = this.tagInput.trim();
    if (value && !this.tags.includes(value)) {
      this.form.get('tags')!.setValue([...this.tags, value]);
    }
    this.tagInput = '';
  }

  removeTag(tag: string): void {
    this.form.get('tags')!.setValue(this.tags.filter(t => t !== tag));
  }

  // ── Image ─────────────────────────────────────────────────────
  triggerFileInput(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.validateAndSetFile(file);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) this.validateAndSetFile(file);
    (event.target as HTMLElement).classList.remove('drag-over');
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    (event.target as HTMLElement).classList.add('drag-over');
  }

  onDragLeave(event: DragEvent): void {
    (event.target as HTMLElement).classList.remove('drag-over');
  }

  validateAndSetFile(file: File): void {
    this.imageError = null;

    if (!this.acceptedTypes.includes(file.type)) {
      this.imageError = 'Only JPG, PNG, and WebP images are accepted.';
      return;
    }

    if (file.size > this.maxFileSizeMD * 1024 * 1024) {
      this.imageError = `Image must be smaller than ${this.maxFileSizeMD}MB.`;
      return;
    }

    this.selectedFile = file;
    this.imageReplaced = true;

    const reader = new FileReader();
    reader.onload = () => { this.imagePreview = reader.result as string; };
    reader.readAsDataURL(file);
  }

  removeNewImage(): void {
    this.selectedFile = null;
    this.imagePreview = null;
    this.imageError = null;
    this.imageReplaced = false;
    this.fileInput.nativeElement.value = '';
  }

  // ── Helpers ───────────────────────────────────────────────────
  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c && c.invalid && c.touched);
  }

  totalTime(): number {
    return (this.form.get('prepTimeMins')?.value || 0) +
           (this.form.get('cookTimeMins')?.value || 0);
  }

  get submitting(): boolean {
    return this.step === 'updating' || this.step === 'uploading';
  }

  get stepLabel(): string {
    if (this.step === 'updating')  return 'Saving changes...';
    if (this.step === 'uploading') return 'Uploading image...';
    return 'Save changes';
  }

  goToDetail(): void {
    this.router.navigate(['/recipes', this.recipeId]);
  }


  // ── Submit ────────────────────────────────────────────────────
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.step = 'updating';
    this.submitError = null;

    const payload: RecipeRequest = this.form.value;

    this.recipeService.updateRecipe(this.recipeId, payload).pipe(
      switchMap((updated) => {
        if (this.selectedFile) {
          this.step = 'uploading';
          return this.recipeService.uploadImage(updated.id, this.selectedFile).pipe(
            switchMap(() => of(updated))
          );
        }
        return of(updated);
      })
    ).subscribe({
      next: () => {
        this.step = 'done';
        this.router.navigate(['/recipes', this.recipeId]);
      },
      error: (err) => {
        this.submitError = this.step === 'uploading'
          ? 'Changes saved but image upload failed. You can update the image again.'
          : err.status === 400
            ? 'Please check your inputs and try again.'
            : 'Something went wrong. Please try again.';
        this.step = 'error';
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
