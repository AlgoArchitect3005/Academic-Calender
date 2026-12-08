function PageContainer({ children }) {
  return (
    <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 lg:p-5 xl:p-6">
      {children}
    </main>
  );
}

export default PageContainer;
