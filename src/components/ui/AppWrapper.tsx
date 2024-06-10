export const AppWrapper = ({ children }: { children: React.ReactNode }) => {
  return <div className="h-screen w-screen flex flex-row">{children}</div>;
};
