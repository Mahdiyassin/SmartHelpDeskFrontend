import apiClient from './apiClient'
import { API } from '../config/routes'

// ProfileController (signed-in user)
const profileService = {
  get: () => apiClient.get(API.profile).then((r) => r.data),
  update: (input) => apiClient.put(API.profile, input).then((r) => r.data),
}

export default profileService
