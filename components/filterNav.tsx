import { FilePlus2, ListFilterIcon } from "lucide-react"

const FilterNav = () => {
  return (
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-2">
        <span>
          <FilePlus2 className="w-4 h-4" />
        </span>
        <span>
          <ListFilterIcon className="w-4 h-4" />
        </span>
      </div>
    </div>
  )
}

export default FilterNav
