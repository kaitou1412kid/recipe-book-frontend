import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { RecipeResponse } from "../models/recipe.model";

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
}