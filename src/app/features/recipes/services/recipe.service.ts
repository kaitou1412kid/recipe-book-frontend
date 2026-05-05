import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { RecipeRequest, RecipeResponse } from "../models/recipe.model";

@Injectable({
    providedIn: 'root'
})

export class RecipeService {

    apiUrl: string = "http://localhost:8080/api/recipes";

    constructor(private http: HttpClient){}

    getAllRecipe(): Observable<RecipeResponse[]>{
        return this.http.get<RecipeResponse[]>(this.apiUrl);
    }

    getRecipeById(id: number): Observable<RecipeResponse>{
        return this.http.get<RecipeResponse>(this.apiUrl + '/' + id);
    }

    createRecipe(request: RecipeRequest): Observable<RecipeResponse>{
        return this.http.post<RecipeResponse>(this.apiUrl + '/create', request);
    }

    updateRecipe(id: number, request: RecipeRequest): Observable<RecipeResponse> {
        return this.http.put<RecipeResponse>(this.apiUrl + "/" + id + "/update", request);
    }

    uploadImage(id: number, file: File): Observable<void> {
        const formData = new FormData();
        formData.append('image', file);
        return this.http.post<void>(this.apiUrl + "/" + id + "/image", formData);
    }
}