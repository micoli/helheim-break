import { createContext, useContext } from 'react'

interface FieldLinks {
  id?: string
  'aria-describedby'?: string
  'aria-invalid'?: true
  required?: boolean
}

export const FieldContext = createContext<FieldLinks>({})

// What ties a control to the label, hint and error of the field around it.
export const useField = () => useContext(FieldContext)
