import {Button, Dropdown, DropdownOption} from "@/design-system";

export function Choice({label, value, options, onChange}: {
  label:string; value:string; options:readonly {value:string; label:string}[]; onChange:(value:string)=>void;
}) {
  const selected = options.find(item=>item.value===value);
  return <Dropdown trigger={<Button size="medium" appearance="outlined">{label} · {selected?.label} <span aria-hidden>▾</span></Button>}>
    {options.map(item=><DropdownOption key={item.value} selected={item.value===value} onClick={()=>onChange(item.value)}>{item.label}</DropdownOption>)}
  </Dropdown>;
}
