import { useState } from "react";

interface DropdownOnOffComponentProps {
  children: React.ReactNode;
  title: string;
  className: string;
  checked: boolean;
}

const DropdownOnOffComponent = ({ children, title, className, checked = true } : DropdownOnOffComponentProps) => {
    const [isOpen, setIsOpen] = useState(checked);
    const toggle = () => setIsOpen(!isOpen);

    let classes = "w-full flex flex-col bg-gray-50 rounded-lg border-gray-200 border-2 " + className;
    return (
      <div className={classes}>
        <div className="flex flex-row justify-between px-4">
          <h2 className="text-gray-800 text-lg my-1">{ title }</h2>
          <button className="text-lg my-auto" onClick={toggle}>{isOpen ? "🔼" : "🔽"}</button>
        </div>
        <div className="px-2 py-2">
          {isOpen ? children : null}
        </div>
      </div>
    );
  }

export default DropdownOnOffComponent;