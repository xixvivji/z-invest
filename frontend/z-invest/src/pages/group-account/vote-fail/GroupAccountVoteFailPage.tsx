import { Header, getIconStyle } from "@/widgets/header/Header";

const GroupAccountVoteFailPage = () => {
  return (
    <Header
      borderColor="border-transparent"
      leftContent={
        <button
          onClick={() => (window.location.href = "/group-account")}
          className="w-10 h-10 flex items-center justify-start text-gray-800"
        >
          <span
            className="w-5 h-5 bg-current"
            style={getIconStyle("/icons/header/X.svg")}
          />
        </button>
      }
    />
  );
};

export default GroupAccountVoteFailPage;
