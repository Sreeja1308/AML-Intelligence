import React,{useEffect,useState} from "react";
import axios from "../api";

export default function TransactionStream(){

const [data,setData] = useState([])

useEffect(()=>{

const interval=setInterval(async()=>{

const res = await axios.get("/simulate")

setData(prev=>[res.data,...prev.slice(0,8)])

},3000)

return ()=>clearInterval(interval)

},[])

return(

<table>

<thead>
<tr>
<th>User</th>
<th>Merchant</th>
<th>Amount</th>
</tr>
</thead>

<tbody>

{data.map((t,i)=>(

<tr key={i}>
<td>{t.user_id}</td>
<td>{t.merchant_id}</td>
<td>{t.amount}</td>
</tr>

))}

</tbody>

</table>

)

}