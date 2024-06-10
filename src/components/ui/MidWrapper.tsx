export const MidWrapper = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="bg-[#FAF9FC] w-full p-5 overflow-y-scroll no-scrollbar shadow-[inset_0_0px_8px_rgba(0,0,0,0.2)]">
      {children}
    </div>
  );
};
