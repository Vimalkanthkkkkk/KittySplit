import { combineReducers, createSlice, PayloadAction } from '@reduxjs/toolkit'
import { expenses, Finalobject, initialstate } from './types'
import { configureStore } from '@reduxjs/toolkit'

const Kittyobject: Finalobject = {
    kittiesObjects: []
}

type detail = {
  id: string | string[]
  person: string, 
  email: string
}


const kittySlice = createSlice({
  name: "kitty",
  initialState: Kittyobject,
  reducers: {
      addKitty: (state: Finalobject, action: PayloadAction<initialstate>) => {
        const kitty = state.kittiesObjects.find(k => k.id === action.payload.id)
        if(kitty){
          return
        }else{
          state.kittiesObjects.push(action.payload);
        }
      },
      addName: (state: Finalobject, action: PayloadAction<detail>) => {
        const { id, person, email } = action.payload;
        const num = Number(id);
        const kitty = state.kittiesObjects.find(k => k.id === num);
        if (kitty) {
          kitty.Name = person;
          kitty.Email = email;
        }
      },
      addparticipants: (state: Finalobject, action: PayloadAction<{id:string | string [],participants : string[]}>) => {
        const {id , participants} = action.payload;
        const num = Number(id);
        const kitty = state.kittiesObjects.find(k => k.id === num);
        if(kitty){
          participants.map((name , i)=> {
            kitty.Participants.push(name);
          })
        }
      },
      deleteKitty: (state: Finalobject, action: PayloadAction<{id:number}>) => {
        state.kittiesObjects = state.kittiesObjects.filter(k => k.id !== action.payload.id);
      },
      addPriorinfo: (state: Finalobject, action: PayloadAction<{data: expenses, id:number }>) => {
        const kitty = state.kittiesObjects.find(k => k.id === action.payload.id);
        if (!kitty) return;
        const existingIndex = kitty.kitties.findIndex(e => e.id === action.payload.data.id);
        if (existingIndex >= 0) {
          kitty.kitties[existingIndex] = action.payload.data;
        } else {
          kitty.kitties.push(action.payload.data);
        }
      },
      
      addExpenses :(state: Finalobject, action : PayloadAction<{data : expenses ,id:number , prevexid? : string  , isUpdate? : boolean}>) => {
        const { data, id, prevexid, isUpdate = false } = action.payload;
        const kitty = state.kittiesObjects.find(k => k.id === id);
        if (!kitty) return;
        if (isUpdate && prevexid) {
          const existingIndex = kitty.kitties.findIndex(e => e.id === prevexid);
          if (existingIndex >= 0) {
            kitty.kitties[existingIndex] = data;
          }
        } else {
          if (prevexid) {
            const draftIndex = kitty.kitties.findIndex(e => e.id === prevexid);
            if (draftIndex >= 0) {
              console.log('Removing draft expense:', prevexid);
              kitty.kitties.splice(draftIndex, 1);
            }
          }
          kitty.kitties.push(data);
        }
      },
      addTransfer :(state: Finalobject, action : PayloadAction<{data : expenses ,id:number }>) => {
        const {data , id } = action.payload;
        const kitty = state.kittiesObjects.find(k => k.id === id);
        if (!kitty) return;
        kitty?.kitties.push(data)
      },
      removeDraftExpense: (state: Finalobject, action: PayloadAction<{expenseId: string, kittyId: number}>) => {
        const { expenseId, kittyId } = action.payload;
        const kitty = state.kittiesObjects.find(k => k.id === kittyId);
        if (!kitty) return;

        kitty.kitties = kitty.kitties.filter(e => e.id !== expenseId);
      },
  },
});

export interface SelectedIdState {
  currentId: string | null;
}

const selectedIdSlice = createSlice({
  name: "selectedId",
  initialState: {
    currentId: null
  } as SelectedIdState,
  reducers: {
    setuserId: (state, action: PayloadAction<string>) => {
      state.currentId = action.payload;
    },
    clearSelectedId: (state) => {
      state.currentId = null;
    }
  },
});

const rootReducer = combineReducers({
  kitty: kittySlice.reducer,
  selectedId: selectedIdSlice.reducer,
});


export const store = configureStore({
  reducer: rootReducer 
});


export const { addKitty, addName, addparticipants, deleteKitty , addPriorinfo , addExpenses , addTransfer ,removeDraftExpense } = kittySlice.actions;
export const { setuserId, clearSelectedId } = selectedIdSlice.actions;

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default rootReducer;
