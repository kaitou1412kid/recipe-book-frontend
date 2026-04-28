import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RecipeService } from '../../services/recipe.service';
import { Router } from '@angular/router';
import { RecipeRequest } from '../../models/recipe.model';
import { of, switchMap } from 'rxjs';

type SubmitStep = 'idle' | 'creating' | 'uploading' | 'done' | 'error';

@Component({
  selector: 'app-recipe-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './recipe-create.component.html',
  styleUrl: './recipe-create.component.css'
})
export class RecipeCreateComponent {

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  form: FormGroup;
  tagInput: string  = '';

  // Image State
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  imageError: string | null = null;
  readonly maxFileSizeMB = 5;
  readonly accepteedTypes = ['image/jpeg', 'image/png', 'iamge/webp'];

  // Submit state
  step: SubmitStep = 'idle';
  submitError: string | null = null;

  readonly units = ['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'oz', 'lb', 'piece', 'pinch'];

  constructor(private fb: FormBuilder, private recipeService: RecipeService, public router: Router){
    this.form = this.fb.group({
      title:        ['', [Validators.required, Validators.minLength(3)]],
      description:  ['', [Validators.required, Validators.minLength(10)]],
      instructions: ['', [Validators.required, Validators.minLength(20)]],
      prepTimeMins: [null, [Validators.required, Validators.min(1)]],
      cookTimeMins: [null, [Validators.required, Validators.min(1)]],
      servings:     [null, [Validators.required, Validators.min(1)]],
      ingredients:  this.fb.array([this.newIngredient()]),
      tags:         this.fb.control<string[]>([])
    })
  }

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
    if (this.ingredients.length > 1) {
      this.ingredients.removeAt(index);
    }
  }

  ingredientControl(index: number, field: string): AbstractControl {
    return this.ingredients.at(index).get(field)!;
  }

  // ── Tags ─────────────────────────────────────────────────────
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

  // Image
  triggerFileInput(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if(!file) return;
    this.validateAndSetFile(file);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if(file) this.validateAndSetFile(file);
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

    if(!this.accepteedTypes.includes(file.type)){
      this.imageError = 'Only JPG, PNG and WebP images are accepted.';
      return;
    }

    if(file.size > this.maxFileSizeMB * 1024 * 1024) {
      this.imageError = `Image must be smaller than ${this.maxFileSizeMB}MB.`;
      return;
    }

    this.selectedFile = file;

    const reader = new FileReader();
    reader.onload = () => {this.imagePreview = reader.result as string;};
    reader.readAsDataURL(file);
  }

  removeImage(): void {
    this.selectedFile = null;
    this.imagePreview = null;
    this.imageError = null;
    this.fileInput.nativeElement.value = '';
  }

  // ── Helpers ───────────────────────────────────────────────────
  isInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.invalid && control.touched);
  }

  totalTime(): number {
    return (this.form.get('prepTimeMins')?.value || 0) +
           (this.form.get('cookTimeMins')?.value || 0);
  }

  get submitting(): boolean {
    return this.step === 'creating' || this.step === 'uploading';
  }

  get stepLabel(): string {
    if(this.step === 'creating') return 'Creating recipe...';
    if(this.step === 'uploading') return 'Uploading image...';
    return 'Create Recipe';
  }

  // Subnmit
  onSubmit(): void {
    if(this.form.invalid){
      this.form.markAllAsTouched();
      return;
    }

    this.step = 'creating';
    this.submitError = null;

    const request: RecipeRequest = this.form.value;
    
    this.recipeService.createRecipe(request).pipe(
      switchMap((created) => {
        if(this.selectedFile) {
          this.step = 'uploading';
          return this.recipeService.uploadImage(created.id, this.selectedFile).pipe(
            switchMap(() => of(created))
          );
        }
        return of(created);
      })
    ).subscribe({
      next: (created) => {
        this.step = 'done';
        this.router.navigate(['/recipes', created.id]);
      },
      error: (err) => {
        this.submitError = this.step === 'uploading'
          ? 'Recipe created but image upload failed. You can add an image later.'
          : err.status === 400
            ? 'Please check your inputs and try again.'
            : 'Something went wrong. Please try again.';
        this.step = 'error';
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/']);
  }
}
