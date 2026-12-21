import useApiList from './useApiList'

/** Id + name options for a select, from a service's lookup endpoint. */
export default function useLookup(service) {
  const { items } = useApiList(service.lookup)
  return items
}
