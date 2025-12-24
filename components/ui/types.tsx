
export type Owedlist = {
    Amount : number ,
    Who : string ,
    Settled : boolean 
}


export type details = {
    name : string ,
    amount : number ,
}

export type expenses = {
    id : string , 
    CreatedAt : string ,
    type : "Expense" | "Transfer" | "Income" , 
    WhoPaid : string ,
    Whatfor : string ,
    HowMuch : number ,
    When : string , 
    Includedme? : boolean , 
    MyShare? :number , 
    Everyone? : boolean ,
    SplitType : "equally" | "amount" | "shares" ,
    Details : details[] ,
}

export type first = {
    id : number ,
    EventName: string ,
    Currency : string ,
    CreatedAt : string ,
    TotalCostofGroup : number , 
    Costme? : number ,
    IPaid? : number ,
    IReceived? : number ,
    Iowe? : number , 
    Owed? : number ,
    OwedList : [string, Owedlist][],
}

export type initialstate = {
    id : number , 
    kitties : expenses[] ,
    initial : first , 
    Name : string ,
    Email? : string ,
    Participants : string[] ,
}

export type Finalobject = {
    kittiesObjects : initialstate[],
}

export const countries = [
  { country: "Albanian lek", code: "ALL" },
  { country: "Afghanistan", code: "AFN" },
  { country: "Algeria", code: "DZD" },
  { country: "American Samoa", code: "USD" },
  { country: "Andorra", code: "EUR" },
  { country: "Angola", code: "AOA" },
  { country: "Argentina", code: "ARS" },
  { country: "Australia", code: "AUD" },
  { country: "Austria", code: "EUR" },
  { country: "Bangladesh", code: "BDT" },
  { country: "Belgium", code: "EUR" },
  { country: "Bhutan", code: "BTN" },
  { country: "Brazil", code: "BRL" },
  { country: "British Indian Ocean Territory", code: "USD" },
  { country: "Cambodia", code: "KHR" },
  { country: "Canada", code: "CAD" },
  { country: "China", code: "CNY" },
  { country: "Croatia", code: "EUR" },
  { country: "Czech Republic", code: "CZK" },
  { country: "Denmark", code: "DKK" },
  { country: "Dominica", code: "XCD" },
  { country: "Egypt", code: "ECP" }, 
  { country: "El Salvador", code: "USD" },
  { country: "India", code: "INR" },
  { country: "Iraq", code: "IQD" },
  { country: "Japan", code: "YEN" }, 
  { country: "Kazakhstan", code: "KZT" },
  { country: "Korea", code: "KRW" },
  { country: "Malaysia", code: "MYR" },
  { country: "Mexico", code: "MXN" },
  { country: "Nepal", code: "NPR" },
  { country: "Norway", code: "NOK" },
  { country: "Pakistan", code: "PKR" },
  { country: "Qatar", code: "QAR" },
];

