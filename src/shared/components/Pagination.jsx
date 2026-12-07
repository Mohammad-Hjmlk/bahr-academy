import ReactPaginate from "react-paginate";

const Pagination = ({ current, totalCount, perPage, onChange }) => {
  return (
    <ReactPaginate.default
      pageCount={Math.ceil(totalCount / perPage)}
      forcePage={current - 1}
      onPageChange={(e) => onChange(e.selected + 1)}
      previousLabel={<img src="/picture/right.png" className="h-[22px] w-[22px]" />}
      nextLabel={<img src="/picture/left.png" className="h-[22px] w-[22px]" />}
      breakLabel="..."
      pageRangeDisplayed={3}
      marginPagesDisplayed={1}
      containerClassName="mt-15 flex items-center justify-center gap-4 max-[700px]:mt-8 max-[700px]:gap-3"
      pageLinkClassName="flex h-8 w-8 items-center justify-center rounded-[7px] text-[var(--color-text-muted)] cursor-pointer"
      activeLinkClassName="!bg-[var(--color-primary)] !text-[var(--color-text-inverse)]"
      previousLinkClassName="flex items-center justify-center cursor-pointer"
      nextLinkClassName="flex items-center justify-center cursor-pointer"
      breakLinkClassName="text-[var(--color-text-muted)]"
      disabledLinkClassName="opacity-40 pointer-events-none"
      renderOnZeroPageCount={null}
    />
  );
};

export default Pagination;