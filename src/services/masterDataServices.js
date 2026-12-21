import createCrudService from './crudService'
import { API } from '../config/routes'

// TeamsController, CategoriesController, UrgenciesController (priorities), SlaPoliciesController
export const teamsService = createCrudService(API.teams)
export const categoriesService = createCrudService(API.categories)
export const prioritiesService = createCrudService(API.priorities)
export const slaPoliciesService = createCrudService(API.slaPolicies)
