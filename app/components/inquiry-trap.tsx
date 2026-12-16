// Keep this field outside the tab order and away from browser autofill.
export function InquiryTrap() {
  return <span aria-hidden="true" style={{position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden"}}>
    <input type="text" name="website" tabIndex={-1} autoComplete="off" />
  </span>;
}
